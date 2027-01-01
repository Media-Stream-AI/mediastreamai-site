/**
 * Studio-render backdrops. The product visualisations are rendered on light studio
 * backgrounds; the panel behind each image is painted with the colours sampled from that
 * image's own border (top strip, left-centre, bottom strip of the -960 derivative) so the
 * render sits in a matching panel rather than reading as a white square on the dark page.
 *
 * Regenerate after replacing an image: sample the outer 4% of each edge.
 */
const BACKDROPS: Record<string, readonly [top: string, mid: string, bottom: string]> = {
  '/images/msai-modular-p11-2mw-system': ["#eceff2","#edf0f3","#edf0f3"],
  '/images/msai-modular-p11-4mw-system': ["#ebeef1","#eceff2","#ecf0f3"],
  '/images/msai-modular-p11-digital-twin': ["#eaeef1","#eceff3","#edf0f3"],
  '/images/msai-modular-p11-gpu-pod': ["#eceff2","#edf0f3","#edf0f3"],
  '/images/msai-modular-p11-gpu-pod-front': ["#eef1f4","#edf0f3","#edf0f3"],
  '/images/msai-modular-p11-cooling-pod': ["#ecf0f3","#edf0f3","#e8ebee"],
  '/images/msai-modular-p11-gpu-cooling': ["#eceff3","#edf0f3","#edf0f3"],
  '/images/msai-modular-p11-power-pod': ["#ecf0f3","#edf0f3","#edf0f3"],
  '/images/msai-modular-p11-power-ab': ["#eceff3","#edf0f3","#edf0f3"],
  '/images/msai-modular-p11-sofc': ["#edf0f3","#edf0f3","#edf0f3"],
  '/images/msai-modular-p11-diagram-power': ["#f4f5f9","#f4f5f9","#f4f5f9"],
  '/images/msai-modular-p11-diagram-cooling': ["#f4f5f9","#f4f5f9","#f4f5f9"],
  '/images/msai-modular-p11-diagram-sofc': ["#f4f5f9","#f4f5f9","#f4f5f9"],
  '/images/msai-modular-p11-heat-rejection': ["#eceff2","#edf0f3","#eceff3"],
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
