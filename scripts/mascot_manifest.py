"""Write src/components/mascotLayers.ts from the files in assets/mascot.

A frame uses Bizz's split layers (body, top, bottom, detail) when all three of body, top and bottom are there,
and the older shell plus detail otherwise. React Native needs every image as a fixed require, which is why
this list is written out rather than worked out in the app.
Usage: python3 scripts/mascot_manifest.py   (from the repo root)
"""
import os

FRAMES = ['wave', 'wave-2', 'wave-3', 'points', 'celebrate', 'celebrate-2', 'celebrate-3', 'nudge', 'thinking']
ASSETS = 'assets/mascot'
OUT = 'src/components/mascotLayers.ts'


def req(frame, layer):
    return f"require('../../{ASSETS}/mascot-{frame}-{layer}.png')"


def has(frame, layer):
    return os.path.exists(f'{ASSETS}/mascot-{frame}-{layer}.png')


def main():
    src = open(OUT).read()
    head = src[: src.index('export const LAYERS')]
    lines = ['export const LAYERS: Record<string, MascotLayers> = {']
    split = 0
    for f in FRAMES:
        if not has(f, 'detail'):
            raise SystemExit(f'missing {ASSETS}/mascot-{f}-detail.png')
        if all(has(f, x) for x in ('body', 'top', 'bottom')):
            layers, split = ('body', 'top', 'bottom', 'detail'), split + 1
        elif has(f, 'shell'):
            layers = ('shell', 'detail')
        else:
            raise SystemExit(f'{f} has neither the split layers nor a shell')
        lines.append(f"  '{f}': {{")
        lines += [f'    {x}: {req(f, x)},' for x in layers]
        lines.append('  },')
    lines.append('};')
    open(OUT, 'w').write(head + '\n'.join(lines) + '\n')
    print(f'{split} of {len(FRAMES)} frames use the split layers')


if __name__ == '__main__':
    main()
