import {japanese,normalize} from './words.mjs'

// An English label can point to a Japanese article. Keep the edition column
// of the search index unchanged so that links still go to the right page.
export function titleLabels(index,feeds,reviewed,fallback){
 const labels=Object.create(null)
 for(const [title,en] of Object.entries(reviewed))labels[normalize(title)]=en
 for(const [site,rows] of Object.entries(index)){
   const byPath=new Map()
   for(const [path,ja,en] of rows){
     const key=normalize(ja)
     if(en&&!japanese.test(en)&&(site==='features'||!labels[key]))labels[key]=en
     const label=labels[key]||fallback[key]
     if(label&&!japanese.test(label))byPath.set(path.replace(/\/$/,''),label)
   }
   // A digest may abbreviate the page heading or use different punctuation.
   for(const {path,title} of feeds[site]||[]){
     const label=byPath.get(path.split('#')[0].replace(/\/$/,''))
     if(label)labels[normalize(title)]??=label
   }
 }
 return labels
}
