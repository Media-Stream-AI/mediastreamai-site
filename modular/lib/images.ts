/**
 * Studio-render backdrops. The product visualisations are rendered on light studio
 * backgrounds; the panel behind each image is painted with the colours sampled from that
 * image's own border (top strip, left-centre, bottom strip of the -960 derivative) so the
 * render sits in a matching panel rather than reading as a white square on the dark page.
 *
 * Regenerate after replacing an image: sample the outer 4% of each edge.
 */
const BACKDROPS: Record<string, readonly [top: string, mid: string, bottom: string]> = {
  '/images/msai-modular-2mw-sofc-array': ['#babbbf', '#bdbfc3', '#b0aeaf'],
  '/images/msai-modular-2mw-system': ['#e2e4ea', '#d4d4d7', '#c7c7cb'],
  '/images/msai-modular-4-8mw-it-power-pod': ['#b6b5b7', '#c2c0c1', '#9d9ca0'],
  '/images/msai-modular-4mw-system': ['#dadfe8', '#b8bbc2', '#d1d3dc'],
  '/images/msai-modular-gpu-compute-pod': ['#a09b9b', '#bab8b7', '#9d9b9c'],
  '/images/msai-modular-gpu-pods-warehouse': ['#979799', '#8e9095', '#929292'],
};

/** Accepts a base path (`/images/x`) or a derivative URL (`/images/x-960.webp`). */
export function imageBackdrop(src: string): string | undefined {
  const base = src.replace(/-\d+\.(webp|avif|png|jpe?g)$/, '');
  const c = BACKDROPS[base];
  return c ? `linear-gradient(180deg, ${c[0]} 0%, ${c[1]} 50%, ${c[2]} 100%)` : undefined;
}

/** The image's bottom-edge colour, used to paint the panel the render sits in (card body, caption). */
export function imageTone(src: string): string | undefined {
  const base = src.replace(/-\d+\.(webp|avif|png|jpe?g)$/, '');
  return BACKDROPS[base]?.[2];
}

/**
 * Inline style for a full-width band that carries a studio render: the band is painted with the
 * render's own backdrop so the image reads as part of the page, not a light rectangle on a dark one.
 * Use with className "section tone".
 */
export function toneStyle(src: string): Record<string, string> | undefined {
  const bg = imageBackdrop(src);
  const tone = imageTone(src);
  return bg && tone ? { ['--tone-bg']: bg, ['--tone']: tone } : undefined;
}
