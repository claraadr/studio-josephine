/**
 * Motif de la grille des réalisations (maquette) : des lignes de deux tuiles,
 * 1/3 + 2/3, puis 1/2 + 1/2, puis 2/3 + 1/3, et ainsi de suite tous les six projets.
 * Une tuile seule sur la dernière ligne prend toute la largeur.
 * Sert à la construction de la page et, après chaque filtrage, dans le navigateur.
 */
export type FormatTuile = 'tiers' | 'deux-tiers' | 'moitie' | 'pleine';

const MOTIF: [FormatTuile, FormatTuile][] = [
  ['tiers', 'deux-tiers'],
  ['moitie', 'moitie'],
  ['deux-tiers', 'tiers'],
];

export function formatsBento(nombre: number): FormatTuile[] {
  return Array.from({ length: nombre }, (_, i) => {
    if (nombre % 2 === 1 && i === nombre - 1) return 'pleine';
    return MOTIF[Math.floor(i / 2) % MOTIF.length][i % 2];
  });
}

export const FORMATS: FormatTuile[] = ['tiers', 'deux-tiers', 'moitie', 'pleine'];
