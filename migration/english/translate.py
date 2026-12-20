"""Local Japanese to English translation. Only model files are downloaded."""
import json, os, sys, hashlib, subprocess, urllib.request, shutil, time
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor

root = Path(__file__).resolve().parent
work = root.parents[2] / '.migration/en'
request = Path(sys.argv[1]).resolve()
keys = json.loads(request.read_text(encoding='utf-8'))
work.mkdir(parents=True, exist_ok=True)
os.chdir(work)
sys.path.insert(0, str(work/'py'))
if not (work/'py/ctranslate2/__init__.py').exists():
    subprocess.run([sys.executable, '-m', 'pip', 'install', '--only-binary=:all:',
                    '--target', str(work/'py'), 'ctranslate2==4.9.4', 'sentencepiece==0.2.3',
                    'numpy==2.5.5', 'pyyaml==6.0.5'],check=True)
manifest = json.loads((root/'model.json').read_text(encoding='utf-8-sig'))
Path('q').mkdir(exist_ok=True)
def digest(p):
    with p.open('rb') as f:
        return hashlib.file_digest(f,'sha256').hexdigest()
for name, sha in manifest['files'].items():
    target = Path('q')/name
    if not target.exists() or digest(target)!=sha:
        part = Path('q')/(name+'.part')
        print('Downloading', name, flush=True)
        with urllib.request.urlopen(manifest['base']+name,timeout=180) as src, part.open('wb') as out:
            shutil.copyfileobj(src,out)
        if digest(part)!=sha:
            raise ValueError('Model checksum mismatch for '+name)
        part.replace(target)

import ctranslate2 as ct, sentencepiece as sp
from concurrent.futures import ThreadPoolExecutor
src=sp.SentencePieceProcessor(model_file='q/src.spm.model')
tgt=sp.SentencePieceProcessor(model_file='q/tgt.spm.model')
mt=ct.Translator('q',device='cpu',compute_type='int8',inter_threads=6,intra_threads=1)
def run(part):
    tok=src.encode(part,out_type=str)
    ans=mt.translate_batch(tok,beam_size=1,max_batch_size=96,max_decoding_length=min(220,max(map(len,tok))*2+12),repetition_penalty=1.05)
    return tgt.decode([r.hypotheses[0] for r in ans])

def clean(k,v):
    v=v.strip()
    if not v: raise ValueError('Empty translation for '+k[:60])
    if '磁歪' in k:
        import re
        v=re.sub(r'magneto[- ]?(?:distortion|striction|strain|distraction|deformation|distorsion)', 'magnetostriction', v, flags=re.I)
    if k.endswith('。') and not v.endswith(('.', '!', '?', '”', '"')):v+='.'
    return v
keys.sort(key=len)
print('Translating',len(keys),'changed segments',flush=True)
result={}
with ThreadPoolExecutor(6) as ex:
    batches=[keys[i:i+192] for i in range(0,len(keys),192)]
    for batch,values in zip(batches,ex.map(run,batches)):
        for k,v in zip(batch,values,strict=True):
            result[k]=clean(k,v)
request.write_text(json.dumps(result,ensure_ascii=False),encoding='utf-8')
