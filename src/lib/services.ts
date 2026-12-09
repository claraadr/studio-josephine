/**
 * « Services » d'une étude de cas : les disciplines, puis les savoir-faire, séparés par des virgules,
 * en minuscules sauf le premier mot et les sigles (UX/UI, SEO…).
 * Ex. Packaging + Direction artistique, Illustration → « Packaging, direction artistique, illustration ».
 */
import type { Projet } from './projets';

// Un sigle (UX/UI, SEO, 3D) ou un mot à majuscule intérieure (WordPress) garde sa casse.
const garderCasse = (mot: string) => /\p{Lu}.*\p{Lu}/u.test(mot) || /\d/.test(mot);

export function servicesDe(projet: Projet): string {
  const liste = [...projet.data.disciplines, ...(projet.data.savoirFaire ?? [])]
    .map((s) => s.trim())
    .filter((s, i, tous) => s && tous.findIndex((t) => t.toLowerCase() === s.toLowerCase()) === i);
  const texte = liste
    .join(', ')
    .replace(/[\p{L}\p{N}/'’-]+/gu, (mot) => (garderCasse(mot) ? mot : mot.toLowerCase()));
  return texte.charAt(0).toUpperCase() + texte.slice(1);
}
