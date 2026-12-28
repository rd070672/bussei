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
