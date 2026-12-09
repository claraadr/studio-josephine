/**
 * Les GIF animés des galeries, convertis en vidéos MP4 à la construction du site (voir src/lib/galerie.ts).
 */
import type { APIRoute, GetStaticPaths } from 'astro';
import type { ImageMetadata } from 'astro';
import { projetsTries } from '../../lib/projets';
import { gifsDes, videoDuGif } from '../../lib/galerie';

export const getStaticPaths: GetStaticPaths = async () =>
  gifsDes(await projetsTries()).map(({ nom, image }) => ({ params: { nom }, props: { image } }));

export const GET: APIRoute = ({ props }) =>
  new Response(new Uint8Array(videoDuGif(props.image as ImageMetadata)), {
    headers: { 'Content-Type': 'video/mp4' },
  });
