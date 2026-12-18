<script setup>
defineProps({ section: String })
</script>

<script>
// 線図は SVG として静的に出力し、配色は各リンクから継承する。
const { cos, sin, PI, hypot } = Math
const point = (x, y) => x.toFixed(1) + ',' + y.toFixed(1)
const line = (n, sample) => 'M' + Array.from({ length: n+1 }, (_,i) => sample(i/n)).join(' ')

// 傾けたトーラスに巻いた閉曲線
const winding = line(1200, t => {
  const a = 2*PI*t, b = 39*a, r = 43 + 20*cos(b)
  const x = r*cos(a), y = .58*r*sin(a) + 16*sin(b)
  return point(76 + .94*x + .34*y, 56 + .94*y - .34*x)
})

// 二つの副格子をもつ立方格子。奥から手前の順に描く。
const lattice = []
for (let z=0;z<3;z++) for (let i=0;i<3;i++) for(let j=0;j<3;j++) {
  const x = 76 + (i-1)*25 - (j-1)*17
  const y = 56 + (i-1)*7 + (j-1)*11 - (z-1)*28
  const bonds = [[i,25,7],[j,-17,11],[z,0,-28]]
    .filter(([k])=>k<2).map(([,u,v])=>'M'+point(x,y)+'l'+point(u,v)).join('')
  lattice.push({x,y,bonds,large:(i+j+z)%2===0,depth:i+j+z})
}
lattice.sort((a,b)=>a.depth-b.depth)

// ガウス型ピークを等間隔の格子で標本化し、手前の帯で後面を隠す。
function surface(x,y) {
  const r = hypot(x,y)
  const h = 58*Math.exp(-3.8*r*r) - 13*Math.exp(-12*(r-.8)**2)
  return point(76 + 38*x - 32*y, 66 + 10*x + 16*y - h)
}
const mesh = Array.from({length:24}, (_,i)=>{
  const y=i/12-1
  const edge = line(24,t=>surface(2*t-1,y)) + 'L' +
    Array.from({length:25},(_,j)=>surface(1-j/12,y+1/12)).join(' ') + 'Z'
  const ribs = Array.from({length:23},(_,j)=>line(1,t=>surface((j+1)/12-1,y+t/12))).join('')
  return edge + ribs
})
</script>

<template>
  <svg class="plate" viewBox="0 0 152 112" fill="none" stroke="currentColor"
       stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
    <path v-if="section==='Review'" :d="winding" stroke-width="1.05" />
    <g v-else-if="section==='Notes'">
      <path v-for="p in lattice" :key="'b'+p.x+'-'+p.y" :d="p.bonds" stroke-width="1.1" />
      <circle v-for="p in lattice" :key="'a'+p.x+'-'+p.y" :cx="p.x" :cy="p.y"
              :r="p.large ? 4.5 : 3.2" :fill="p.large ? 'currentColor' : 'var(--paper)'" stroke-width="1.35"/>
    </g>
    <g v-else stroke-width=".78">
      <path v-for="(d,i) in mesh" :key="i" :d="d" fill="var(--paper)" />
    </g>
  </svg>
</template>
