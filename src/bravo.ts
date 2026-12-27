/** Le bravo de la fin, avec son petit nom. Un dessin garde toujours le même : on le retrouve en le rouvrant. */
const BRAVOS = ['Bravo', 'Excellent', 'Magnifique', 'Superbe', 'Chapeau', 'Quel talent'];

export function bravo(id: string): string {
  let n = 0;
  for (const lettre of id) n = (n * 31 + lettre.charCodeAt(0)) >>> 0;
  return `${BRAVOS[n % BRAVOS.length]} Boulettes\u00a0!`;
}
