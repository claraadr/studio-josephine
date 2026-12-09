/**
 * Galerie des études de cas : trois formats (paysage 16:9 en pleine largeur, portrait 4:5 et carré par lignes de 3 au plus),
 * et GIF animés convertis en courtes vidéos.
 * L'optimisation d'images d'Astro fige les GIF (première image seulement) : chaque GIF de galerie
 * devient donc, au moment de la construction, une vidéo MP4 muette (ffmpeg), servie dans /videos/.
 * ffmpeg vient du paquet ffmpeg-static, installé avec les autres dépendances : le site ne dépend pas
 * de ce que la machine de construction a déjà installé.
 */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { ImageMetadata } from 'astro';
import ffmpegStatic from 'ffmpeg-static';
import type { Projet } from './projets';

export interface ElementGalerie {
  image: ImageMetadata;
  alt: string;
}

/**
 * Les trois formats de la galerie. Chaque image prend le format le plus proche de ses proportions
 * et y est recadrée au centre : paysage en pleine largeur, portraits et carrés par lignes de 2 ou 3.
 */
export const FORMATS = {
  paysage: 16 / 9,
  portrait: 4 / 5,
  carre: 1,
} as const;
export type Format = keyof typeof FORMATS;

/** Le format le plus proche (en rapport : 1,24 est plus près du carré que du 16:9). */
export function formatDe(image: ImageMetadata): Format {
  const r = Math.log(proportions(image));
  return (Object.keys(FORMATS) as Format[]).reduce((meilleur, f) =>
    Math.abs(Math.log(FORMATS[f]) - r) < Math.abs(Math.log(FORMATS[meilleur]) - r) ? f : meilleur,
  );
}

/**
 * Répartit n images en lignes de « max » images au plus, aussi égales que possible,
 * les plus longues d'abord : 4 → 2 + 2 ; 5 → 3 + 2 ; 7 → 3 + 2 + 2 (max = 3) ; 3 → 2 + 1 (max = 2).
 */
export function repartir(n: number, max: number): number[] {
  const nbLignes = Math.ceil(n / max);
  const base = Math.floor(n / nbLignes);
  const reste = n % nbLignes;
  return Array.from({ length: nbLignes }, (_, i) => base + (i < reste ? 1 : 0));
}

export type Bloc<T> = { type: 'paysage'; element: T } | { type: 'groupe'; format: Format; elements: T[] };

/**
 * Découpe la galerie, dans l'ordre du CMS : chaque paysage seul, et les portraits (ou les carrés)
 * qui se suivent, regroupés (ils seront ensuite répartis en lignes). Une ligne ne mélange jamais
 * deux formats : toutes ses images ont la même taille.
 * L'image 1 ouvre toujours la galerie en paysage, quelles que soient ses proportions.
 */
export function blocs<T extends { image: ImageMetadata }>(elements: T[]): Bloc<T>[] {
  const resultat: Bloc<T>[] = [];
  for (const [i, el] of elements.entries()) {
    const format = i === 0 ? 'paysage' : formatDe(el.image);
    if (format === 'paysage') resultat.push({ type: 'paysage', element: el });
    else {
      const dernier = resultat.at(-1);
      if (dernier?.type === 'groupe' && dernier.format === format) dernier.elements.push(el);
      else resultat.push({ type: 'groupe', format, elements: [el] });
    }
  }
  return resultat;
}

export const estGif = (image: ImageMetadata) => image.format === 'gif';

/** Proportions largeur / hauteur, d'après les dimensions réelles du fichier. */
export const proportions = (image: ImageMetadata) => image.width / image.height;

/** Nom de la vidéo tirée du GIF n° i de la galerie d'un projet : /videos/<nom>.mp4 */
export const nomVideo = (projet: Projet, i: number) => `${projet.id}-${i + 1}`;

/** Les GIF de toutes les galeries, avec le nom de leur vidéo. */
export function gifsDes(projets: Projet[]) {
  return projets.flatMap((projet) =>
    (projet.data.galerie ?? []).flatMap((el, i) => (estGif(el.image) ? [{ nom: nomVideo(projet, i), image: el.image }] : [])),
  );
}

// Chemin du fichier d'origine : Astro le garde dans une propriété cachée de l'image.
function fichierSource(image: ImageMetadata): string {
  const chemin = (image as ImageMetadata & { fsPath?: string }).fsPath;
  if (!chemin) throw new Error(`GIF introuvable sur le disque : ${image.src}`);
  return chemin;
}

const CACHE = join(process.cwd(), 'node_modules', '.cache', 'videos-gif');

/** Convertit un GIF en vidéo MP4 (H.264, sans son, démarrage rapide). Le résultat est mis en cache. */
export function videoDuGif(image: ImageMetadata): Buffer {
  const source = readFileSync(fichierSource(image));
  const cle = createHash('sha256').update(source).digest('hex').slice(0, 16);
  const sortie = join(CACHE, `${cle}.mp4`);
  if (!existsSync(sortie)) {
    mkdirSync(CACHE, { recursive: true });
    const entree = join(CACHE, `${cle}.gif`);
    writeFileSync(entree, source);
    try {
      execFileSync(
        ffmpegStatic ?? 'ffmpeg',
        [
          '-y', '-loglevel', 'error',
          '-i', entree,
          '-an',
          '-c:v', 'libx264', '-preset', 'slow', '-crf', '22',
          '-pix_fmt', 'yuv420p',
          // H.264 demande des dimensions paires
          '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2',
          '-movflags', '+faststart',
          sortie,
        ],
        { stdio: ['ignore', 'ignore', 'pipe'] },
      );
    } catch (erreur) {
      throw new Error(
        `Impossible de convertir le GIF ${image.src} en vidéo (ffmpeg : relancer « npm ci » pour réinstaller ffmpeg-static) : ${(erreur as Error).message}`,
      );
    }
  }
  return readFileSync(sortie);
}
