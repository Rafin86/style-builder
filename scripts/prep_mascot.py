"""Prepare Bizz's mascot layers for the app.

- Lines up the extra animation frames with the first frame of their pose, by where the legs stand,
  so the robot doesn't shuffle sideways while it waves or celebrates. All of a frame's layers move together.
- Scales from 1024 to 512 (the app shows the mascot at 52 to 64 points, so 512 is still sharp on any phone).
Usage: python3 -I prep_mascot.py <bizz_dir> <out_dir>
"""
import os
import sys

import numpy as np
from PIL import Image

SIZE = 512
GROUPS = {'wave': ['wave-2', 'wave-3'], 'celebrate': ['celebrate-2', 'celebrate-3']}
ALL = ['wave', 'wave-2', 'wave-3', 'points', 'celebrate', 'celebrate-2', 'celebrate-3', 'nudge', 'thinking']


def legs_mid(src, pose):
    a = np.array(Image.open(f'{src}/mascot-{pose}-detail.png').convert('RGBA'))[600:700, :, 3] > 128
    xs = np.where(a.any(axis=0))[0]
    return (xs.min() + xs.max()) / 2


def main(src, out):
    os.makedirs(out, exist_ok=True)
    shift = {p: 0 for p in ALL}
    for base, rest in GROUPS.items():
        b = legs_mid(src, base)
        for p in rest:
            shift[p] = int(round(b - legs_mid(src, p)))
    for p in ALL:
        for layer in ('shell', 'body', 'top', 'bottom', 'detail'):
            path = f'{src}/mascot-{p}-{layer}.png'
            if not os.path.exists(path):
                continue
            im = Image.open(path).convert('RGBA')
            if shift[p]:
                moved = Image.new('RGBA', im.size, (0, 0, 0, 0))
                moved.paste(im, (shift[p], 0))
                im = moved
            im.resize((SIZE, SIZE), Image.LANCZOS).save(f'{out}/mascot-{p}-{layer}.png', optimize=True)
        print(p, 'shift', shift[p])


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
