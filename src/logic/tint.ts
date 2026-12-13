/** Fills each var(--name, #default) with the given colour, and turns the <style> classes into
 *  plain attributes, because the phone's SVG renderer doesn't read CSS classes or variables. */
export function tint(xml: string, vars: Record<string, string>): string {
  let s = xml.replace(/<!--[\s\S]*?-->/g, '').replace(/var\(--([a-z0-9-]+),\s*(#[0-9a-fA-F]{3,8})\)/g, (_m, name: string, def: string) => vars[name] ?? def);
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
  return s.replace(/class="([a-z0-9-]+)"/g, (_m, cls: string) => css[cls] ?? '');
}
