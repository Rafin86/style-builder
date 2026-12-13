/** Fills each var(--name, #default) with the given colour, turns the <style> classes into plain
 *  attributes (the phone's SVG renderer doesn't read CSS classes or variables), and gives a traced
 *  file a viewBox so it scales to fit. Holes in the traced shapes use the even-odd rule. */
export function tint(xml: string, vars: Record<string, string>): string {
  let s = xml
    .replace(/<\?xml[\s\S]*?\?>/g, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<desc>[\s\S]*?<\/desc>/g, '')
    .replace(/var\(--([a-z0-9-]+),\s*(#[0-9a-fA-F]{3,8})\)/g, (_m, name: string, def: string) => vars[name] ?? def);
  const css: Record<string, string> = {};
  const style = s.match(/<style>([\s\S]*?)<\/style>/);
  if (style) {
    for (const [, cls, body] of style[1].matchAll(/\.([a-z0-9-]+)\s*\{([^}]*)\}/g)) {
      css[cls] = body
        .split(';')
        .map((d) => d.split(':').map((x) => x.trim()))
        .filter((d) => d.length === 2 && d[0])
        .map(([k, v]) => `${k}="${v}"`)
        .join(' ');
    }
    s = s.replace(style[0], '');
  }
  s = s.replace(/class="([a-z0-9-]+)"/g, (_m, cls: string) => css[cls] ?? '');
  const open = s.match(/<svg\b[^>]*>/);
  if (open && !/viewBox=/.test(open[0])) {
    const w = open[0].match(/\swidth="([\d.]+)"/);
    const h = open[0].match(/\sheight="([\d.]+)"/);
    if (w && h) {
      const fixed = open[0].replace(/\swidth="[\d.]+"/, '').replace(/\sheight="[\d.]+"/, '').replace('<svg', `<svg viewBox="0 0 ${w[1]} ${h[1]}"`);
      s = s.replace(open[0], fixed);
    }
  }
  return s.replace(/<path /g, '<path fill-rule="evenodd" ').trim();
}

const mix = (hex: string, to: number, t: number) => {
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(v + (to - v) * t));
  return `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
};
export const lighten = (hex: string, t: number) => mix(hex, 255, t);
export const darken = (hex: string, t: number) => mix(hex, 0, t);

/** The colour variables for each of Daniel's SVGs, from the five palette colours (c1..c5). */
export function svgVars(c: string[]) {
  const [c1, c2, c3, c4] = c;
  return {
    shop: {
      'palette-background': darken(c1, 0.6),
      'palette-surface': lighten(c3, 0.7),
      'palette-surface-shade': lighten(c3, 0.45),
      'palette-accent': c3,
      'palette-accent-shade': c2,
      'palette-outline': darken(c1, 0.45),
    },
    outfit: {
      'palette-background': darken(c1, 0.6),
      'palette-primary': darken(c1, 0.4),
      'palette-line': lighten(c3, 0.6),
      'palette-accent': lighten(c4, 0.4),
    },
    selfie: {
      'palette-silhouette': darken(c1, 0.55),
      'palette-paper': '#ffffff',
      'palette-background': lighten(c3, 0.78),
      'palette-background-shade': lighten(c3, 0.65),
      'palette-window-light': lighten(c3, 0.9),
    },
    front: { 'palette-silhouette': darken(c1, 0.55), 'palette-paper': lighten(c3, 0.85) },
    side: { 'palette-silhouette': darken(c1, 0.55), 'palette-paper': lighten(c3, 0.85) },
  };
}
