export const alphabet = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ']

// Use the same targets for the static English page and the filtered Vue list.
export function letterIndex(rows) {
 const ids = []
 const links = new Map()
 rows.forEach(([, english], i) => {
  const letter = english.trim().charAt(0).toUpperCase()
  if (!alphabet.includes(letter) || links.has(letter)) return
  ids[i] = 'letter-' + letter
  links.set(letter, '#' + ids[i])
 })
 return {ids, links}
}

// The introductory examples live on the portal, outside the Review article feed.
const basics = [
 ['物性','physical properties','硬さや抵抗率など、物質の物理的な性質の総称。温度や圧力などの条件によって変化する。','Physical characteristics of a material, such as hardness and resistivity. They can vary with temperature and pressure.'],
 ['電気抵抗','electrical resistance','導体の両端の電圧を流れる電流で割った量。単位は Ω。材料のほか、導体の長さや断面積にも依存する。','The voltage across a conductor divided by the current through it. Measured in ohms (Ω), resistance depends on the material and the conductor’s dimensions.'],
 ['抵抗率','electrical resistivity','材料の電流の流れにくさを表す物性。長さ L、断面積 A、抵抗 R の一様な導線では ρ = RA/L。単位は Ω·m。','A measure of how strongly a material opposes current flow. For a uniform wire of length L, cross-sectional area A and resistance R, ρ = RA/L in Ω·m.'],
 ['電気伝導率','electrical conductivity','電流の流れやすさを表す物性。等方的な材料では抵抗率の逆数で、単位は S/m。','A measure of how readily a material conducts current, in S/m. In an isotropic material it is the reciprocal of resistivity.'],
 ['異方性','anisotropy','測る方向によって物性が異なること。例えば黒鉛では、層に沿う方向の方が層に垂直な方向よりも電流が流れやすい。','Dependence of a physical property on direction. For example, graphite conducts electricity more readily along its layers than across them.']
]
export function withBasics(rows) {
 const known = new Set(rows.map(([term]) => term))
 return [...basics.filter(([term]) => !known.has(term)).map(([term,en,ja,definition]) =>
  [term,en,ja,'about#bussei',definition]), ...rows]
}
