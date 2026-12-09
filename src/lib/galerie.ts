/**
 * Galerie des études de cas : lignes de deux images, et GIF animés convertis en courtes vidéos.
 * L'optimisation d'images d'Astro fige les GIF (première image seulement) : chaque GIF de galerie
 * devient donc, au moment de la construction, une vidéo MP4 muette (ffmpeg), servie dans /videos/.
 */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { ImageMetadata } from 'astro';
import type { Projet } from './projets';

export interface ElementGalerie {
  image: ImageMetadata;
  alt: string;
}

/** Les éléments, deux par ligne, dans l'ordre du CMS ; la dernière ligne peut n'en compter qu'un. */
export function lignes<T>(elements: T[]): T[][] {
  const resultat: T[][] = [];
  for (let i = 0; i < elements.length; i += 2) resultat.push(elements.slice(i, i + 2));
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
        'ffmpeg',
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
        `Impossible de convertir le GIF ${image.src} en vidéo : ffmpeg est-il installé ? ${(erreur as Error).message}`,
      );
    }
  }
  return readFileSync(sortie);
}
