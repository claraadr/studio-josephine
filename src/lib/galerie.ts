/**
 * Galerie des études de cas : paysages en pleine largeur, autres images empilées en colonnes (mosaïque),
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

/** Les images en pleine largeur sont recadrées en 16:9. */
export const PAYSAGE = 16 / 9;

/** À partir de ce rapport largeur / hauteur (3:2), une image est un paysage : pleine largeur, en 16:9. */
export const SEUIL_PAYSAGE = 1.5;

/** Part d'image coupée au plus pour aligner le bas des colonnes ; au-delà, on laisse un vide plutôt que de trop recadrer. */
export const RECADRAGE_MAX = 0.25;

export type Bloc<T> = { type: 'paysage'; element: T } | { type: 'groupe'; elements: T[] };

/**
 * Découpe la galerie, dans l'ordre du CMS : chaque paysage seul, en pleine largeur, et les autres images
 * qui se suivent, regroupées (elles seront empilées en colonnes). L'image 1 ouvre toujours la galerie
 * en paysage, quelles que soient ses proportions.
 */
export function blocs<T extends { image: ImageMetadata }>(elements: T[]): Bloc<T>[] {
  const resultat: Bloc<T>[] = [];
  for (const [i, el] of elements.entries()) {
    if (i === 0 || proportions(el.image) >= SEUIL_PAYSAGE) resultat.push({ type: 'paysage', element: el });
    else {
      const dernier = resultat.at(-1);
      if (dernier?.type === 'groupe') dernier.elements.push(el);
      else resultat.push({ type: 'groupe', elements: [el] });
    }
  }
  return resultat;
}

export interface Empilement<T> {
  /** Les colonnes, de gauche à droite ; dans chaque colonne, les images dans l'ordre du CMS. */
  colonnes: T[][];
  /** Part d'image coupée au plus (image d'une colonne courte, étirée pour aligner le bas des colonnes). */
  recadrage: number;
  /** Bas des colonnes aligné : vrai si le recadrage nécessaire reste sous RECADRAGE_MAX. */
  aligne: boolean;
}

/**
 * Empile des images en colonnes (« façon Pinterest »), sans recadrage a priori. Parmi toutes les répartitions
 * possibles, garde celle dont les colonnes ont les hauteurs les plus proches, puis, à égalité, celle qui suit
 * le mieux l'ordre du CMS (lu de gauche à droite et de haut en bas). Les colonnes plus courtes sont ensuite
 * légèrement étirées (images recadrées au centre) pour que le bas de la mosaïque soit droit.
 * `ecart` : l'espace entre deux images, rapporté à la largeur d'une colonne.
 */
export function empiler<T extends { image: ImageMetadata }>(elements: T[], nbColonnes: number, ecart: number): Empilement<T> {
  const n = elements.length;
  const k = Math.max(1, Math.min(nbColonnes, n));
  const h = elements.map((el) => 1 / proportions(el.image)); // hauteur pour une largeur de 1

  const evaluer = (colonnes: number[][]) => {
    const sommes = colonnes.map((c) => c.reduce((s, i) => s + h[i], 0));
    const hauteurs = colonnes.map((c, j) => sommes[j] + ecart * (c.length - 1));
    const max = Math.max(...hauteurs);
    // Étirer une colonne de « sommes » à « max - écarts » : la part coupée de ses images est 1 - 1 / facteur
    const recadrage = Math.max(...colonnes.map((c, j) => 1 - sommes[j] / (max - ecart * (c.length - 1))));
    // Ordre de lecture : par hauteur du haut de chaque image, puis par colonne ; on compte les inversions
    const places: { i: number; haut: number; col: number }[] = [];
    colonnes.forEach((c, col) => c.reduce((haut, i) => (places.push({ i, haut, col }), haut + h[i] + ecart), 0));
    places.sort((a, b) => a.haut - b.haut || a.col - b.col);
    let inversions = 0;
    for (let a = 0; a < places.length; a++) for (let b = a + 1; b < places.length; b++) if (places[a].i > places[b].i) inversions++;
    return { recadrage, inversions };
  };

  let meilleur: { colonnes: number[][]; recadrage: number; inversions: number } | undefined;
  const garder = (colonnes: number[][]) => {
    const e = evaluer(colonnes);
    const mieux =
      !meilleur ||
      e.recadrage < meilleur.recadrage - 0.03 ||
      (e.recadrage <= meilleur.recadrage + 0.03 &&
        (e.inversions < meilleur.inversions || (e.inversions === meilleur.inversions && e.recadrage < meilleur.recadrage)));
    if (mieux) meilleur = { colonnes: colonnes.map((c) => [...c]), ...e };
  };

  if (n <= 10) {
    // Toutes les répartitions (colonnes non vides, sans compter deux fois la même à l'ordre des colonnes près)
    const colonnes: number[][] = Array.from({ length: k }, () => []);
    const parcourir = (i: number, utilisees: number) => {
      if (i === n) {
        if (utilisees === k) garder(colonnes);
        return;
      }
      for (let c = 0; c < Math.min(utilisees + 1, k); c++) {
        colonnes[c].push(i);
        parcourir(i + 1, Math.max(utilisees, c + 1));
        colonnes[c].pop();
      }
    };
    parcourir(0, 0);
  } else {
    // Beaucoup d'images : chacune va dans la colonne la plus courte
    const colonnes: number[][] = Array.from({ length: k }, () => []);
    const hauteurs = Array(k).fill(0);
    for (let i = 0; i < n; i++) {
      const c = hauteurs.indexOf(Math.min(...hauteurs));
      colonnes[c].push(i);
      hauteurs[c] += h[i] + ecart;
    }
    garder(colonnes);
  }

  // Colonnes rangées de gauche à droite selon leur première image
  const colonnes = meilleur!.colonnes.sort((a, b) => a[0] - b[0]).map((c) => c.map((i) => elements[i]));
  return { colonnes, recadrage: meilleur!.recadrage, aligne: meilleur!.recadrage <= RECADRAGE_MAX };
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
