/**
 * Collection des projets : un dossier par projet dans src/content/projets/,
 * avec un fichier index.md (fiche, textes de l'étude de cas et galerie) ; les images sont dans src/assets/projets/.
 * Mode d'emploi pour ajouter un projet : README.md, « Ajouter un projet ».
 */
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { DISCIPLINES } from './lib/disciplines';

const projets = defineCollection({
  loader: glob({
    pattern: '*/index.md',
    base: './src/content/projets',
    // L'adresse du projet est le nom de son dossier : /projets/atelier-berlot/
    generateId: ({ entry }) => entry.split('/')[0],
  }),
  schema: ({ image }) => {
    // Pages CMS retire les champs vides ; un champ laissé vide à la main ("") compte aussi comme absent.
    const vide = (v: unknown) => (v === '' ? null : v);
    const img = () => z.preprocess(vide, image().nullish());

    // Une image et son texte alternatif. Sans image, le site affiche un aplat neutre légendé.
    const visuel = z
      .object({
        image: img(),
        alt: z.string().nullish(),
        legende: z.string().nullish(),
      })
      .refine((v) => !v.image || (v.alt ?? '').trim().length > 0, {
        message: 'Chaque image doit avoir un texte alternatif (alt) qui décrit ce qu’elle montre.',
      });

    // Un élément de la galerie de l'étude de cas : une image (JPG, PNG, WebP ou GIF) et son texte alternatif.
    const elementGalerie = z.object({
      image: image(),
      alt: z.string().trim().min(1, 'Chaque image de la galerie doit avoir un texte alternatif (alt) qui décrit ce qu’elle montre.'),
    });

    // Une partie du texte de l'étude de cas (Markdown) ; obligatoire, « [À COMPLÉTER : …] » en attendant.
    const partie = (nom: string) => z.string().trim().min(1, `La partie « ${nom} » de l’étude de cas est vide.`);

    return z.object({
      titre: z.string(),
      sousTitre: z.string(),
      resume: z.string(), // résumé d'une ligne
      client: z.string(),
      secteur: z.string(),
      annee: z.preprocess(vide, z.number().int().nullish()), // affichée seulement si elle est connue
      role: z.string(), // rôle de Clara : n'est plus affiché, sert à la description pour les moteurs de recherche
      // Seule source des cartouches et des filtres : la famille (branding, webdesign, print) s'en déduit
      disciplines: z.array(z.enum(DISCIPLINES)).min(1, 'Choisissez au moins une discipline.'),
      savoirFaire: z.array(z.string()).nullish(), // ex. Direction artistique ; « Services » de l'étude de cas, après les disciplines
      couverture: visuel.nullish(),
      ordre: z.number(),
      accueil: z.boolean().default(false), // mis en avant sur l'accueil
      credits: z.array(z.string()).nullish(),
      mention: z.string().nullish(), // à signaler en tête de page (ex. projet de fin d'études)
      conclusion: z.string().nullish(), // la phrase de fin, affichée seulement sans témoignage du client

      // Carte du projet sur l'accueil (maquette) : ligne d'accroche, court texte
      accroche: z.string().nullish(),
      extrait: z.string().nullish(),

      // Avis du client : « Ces entreprises m'ont fait confiance » et galerie de l'étude de cas
      logo: img(), // logo du client (SVG ou PNG), dans src/assets/projets/
      avis: z
        .object({
          citation: z.string().nullish(), // l'avis s'affiche dès que la citation est remplie
          nom: z.string().nullish(),
          role: z.string().nullish(),
          ordre: z.number().nullish(),
        })
        .nullish(),
      // Étude de cas : les quatre parties du texte, puis la galerie, dans l'ordre d'affichage
      contexte: partie('Contexte'),
      objectif: partie('Objectif'),
      processus: partie('Processus'),
      resultat: partie('Résultat'),
      galerie: z.array(elementGalerie).nullish(),
    });
  },
});

export const collections = { projets };
