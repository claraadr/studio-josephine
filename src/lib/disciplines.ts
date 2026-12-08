/**
 * Les disciplines d'un projet : ses cartouches, et la seule source de ses familles (filtres, couleurs).
 * Fichier sans dépendance, lu aussi par le schéma des projets (src/content.config.ts).
 */
export const DISCIPLINES = ['Branding', 'Webdesign', 'UX/UI', 'Print', 'Packaging'] as const;
export type Discipline = (typeof DISCIPLINES)[number];

export type Famille = 'branding' | 'webdesign' | 'print';

/** Branding → Branding ; Webdesign → Webdesign et UX/UI ; Print → Print et Packaging. */
export const FAMILLE_DE: Record<Discipline, Famille> = {
  Branding: 'branding',
  Webdesign: 'webdesign',
  'UX/UI': 'webdesign',
  Print: 'print',
  Packaging: 'print',
};
