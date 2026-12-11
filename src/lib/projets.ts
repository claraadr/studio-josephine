import { getCollection, type CollectionEntry } from 'astro:content';
import { FAMILLE_DE, type Discipline, type Famille } from './disciplines';

export type { Discipline, Famille };
export type Projet = CollectionEntry<'projets'>;

export const familles: { id: Famille; nom: string }[] = [
  { id: 'branding', nom: 'Branding' },
  { id: 'webdesign', nom: 'Webdesign' },
  { id: 'print', nom: 'Print' },
];

/** Objet déjà coché dans le formulaire de contact quand on arrive depuis le bouton d'une offre (/contact/?objet=…). */
export const OBJET_CONTACT: Record<Famille, string> = { branding: 'identite', webdesign: 'site', print: 'imprime' };

export function nomFamille(id: Famille): string {
  return familles.find((f) => f.id === id)?.nom ?? id;
}

/** Tous les projets, dans l'ordre d'affichage choisi par Clara. */
export async function projetsTries(): Promise<Projet[]> {
  const tous = await getCollection('projets');
  return tous.sort((a, b) => a.data.ordre - b.data.ordre);
}

/** Famille d'une discipline, qui donne sa couleur au cartouche. */
export const familleDiscipline = (discipline: Discipline): Famille => FAMILLE_DE[discipline];

/** Familles d'un projet, déduites de ses disciplines, dans l'ordre Branding, Webdesign, Print. */
export function famillesDe(projet: Projet): Famille[] {
  const presentes = new Set(projet.data.disciplines.map(familleDiscipline));
  return familles.map((f) => f.id).filter((f) => presentes.has(f));
}

/** Numéro d'affichage sur deux chiffres : 01, 02… */
export const numero = (n: number) => String(n).padStart(2, '0');
