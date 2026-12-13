/**
 * A small JPEG reader that keeps only the average colour of each 8x8 block (the "DC" value).
 * That gives a 1/8-size copy of the photo, which is all the palette step needs to sample
 * a cheek, hair or eye colour, and it is fast because it skips the full picture decode.
 *
 * Handles baseline JPEGs (what phone cameras and the image picker save), restart markers,
 * any chroma subsampling, and the EXIF orientation tag. Progressive JPEGs and other formats
 * throw, so the caller can say the photo couldn't be read.
 */

export type DcImage = {
  /** Size of the stored picture, before any EXIF rotation. */
  width: number;
  height: number;
  /** EXIF orientation, 1 to 8. */
  orientation: number;
  /** Size as shown on screen, after the EXIF rotation. */
  shownWidth: number;
  shownHeight: number;
  /** RGB at a point given as fractions (0 to 1) of the shown picture. */
  rgbAt: (u: number, v: number) => [number, number, number];
};

type Huff = { lookup: Int32Array; maxcode: Int32Array; valptr: Int32Array; mincode: Int32Array; values: Uint8Array };

function buildHuff(counts: Uint8Array, values: Uint8Array): Huff {
  const maxcode = new Int32Array(18).fill(-1);
  const valptr = new Int32Array(17);
  const mincode = new Int32Array(17);
  const lookup = new Int32Array(1 << 9).fill(-1); // (len << 8) | value for codes up to 9 bits
  let code = 0;
  let k = 0;
  for (let len = 1; len <= 16; len++) {
    valptr[len] = k;
    mincode[len] = code;
    const n = counts[len - 1];
    for (let i = 0; i < n; i++) {
      if (len <= 9) {
        const shift = 9 - len;
        const base = code << shift;
        for (let j = 0; j < 1 << shift; j++) lookup[base + j] = (len << 8) | values[k];
      }
      code++;
      k++;
    }
    maxcode[len] = n ? code - 1 : -1;
    code <<= 1;
  }
  maxcode[17] = 0x7fffffff;
  return { lookup, maxcode, valptr, mincode, values };
}

function readOrientation(d: Uint8Array, start: number, end: number): number {
  // APP1: "Exif\0\0" then a TIFF header.
  if (d[start] !== 0x45 || d[start + 1] !== 0x78 || d[start + 2] !== 0x69 || d[start + 3] !== 0x66) return 1;
  const t = start + 6;
  const le = d[t] === 0x49;
  const u16 = (p: number) => (le ? d[p] | (d[p + 1] << 8) : (d[p] << 8) | d[p + 1]);
  const u32 = (p: number) => (le ? (d[p] | (d[p + 1] << 8) | (d[p + 2] << 16) | (d[p + 3] << 24)) >>> 0 : ((d[p] << 24) | (d[p + 1] << 16) | (d[p + 2] << 8) | d[p + 3]) >>> 0);
  const ifd = t + u32(t + 4);
  if (ifd + 2 > end) return 1;
  const n = u16(ifd);
  for (let i = 0; i < n; i++) {
    const e = ifd + 2 + i * 12;
    if (e + 12 > end) break;
    if (u16(e) === 0x0112) {
      const o = u16(e + 8);
      return o >= 1 && o <= 8 ? o : 1;
    }
  }
  return 1;
}

export function decodeDc(d: Uint8Array): DcImage {
  if (d[0] !== 0xff || d[1] !== 0xd8) throw new Error('not a jpeg');
  const qt: Int32Array[] = [];
  const dcT: Huff[] = [];
  const acT: Huff[] = [];
  let orientation = 1;
  let width = 0;
  let height = 0;
  let restart = 0;
  let comps: { id: number; h: number; v: number; tq: number; td: number; ta: number; bw: number; bh: number; dc: Float32Array; pred: number }[] = [];
  let p = 2;
  while (p < d.length) {
    if (d[p] !== 0xff) {
      p++;
      continue;
    }
    const m = d[p + 1];
    p += 2;
    if (m === 0xd8 || (m >= 0xd0 && m <= 0xd7) || m === 0x01 || m === 0xff) continue;
    if (m === 0xd9) break;
    const len = (d[p] << 8) | d[p + 1];
    const s = p + 2;
    const e = p + len;
    if (m === 0xe1) orientation = readOrientation(d, s, e);
    else if (m === 0xdb) {
      let q = s;
      while (q < e) {
        const pq = d[q] >> 4;
        const tq = d[q] & 15;
        const tab = new Int32Array(64);
        for (let i = 0; i < 64; i++) tab[i] = pq ? (d[q + 1 + i * 2] << 8) | d[q + 2 + i * 2] : d[q + 1 + i];
        qt[tq] = tab;
        q += 1 + (pq ? 128 : 64);
      }
    } else if (m === 0xc0 || m === 0xc1) {
      height = (d[s + 1] << 8) | d[s + 2];
      width = (d[s + 3] << 8) | d[s + 4];
      const nc = d[s + 5];
      comps = [];
      for (let i = 0; i < nc; i++) {
        const b = s + 6 + i * 3;
        comps.push({ id: d[b], h: d[b + 1] >> 4, v: d[b + 1] & 15, tq: d[b + 2], td: 0, ta: 0, bw: 0, bh: 0, dc: new Float32Array(0), pred: 0 });
      }
    } else if (m >= 0xc2 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) {
      throw new Error('unsupported jpeg (progressive or lossless)');
    } else if (m === 0xc4) {
      let q = s;
      while (q < e) {
        const tc = d[q] >> 4;
        const th = d[q] & 15;
        const counts = d.subarray(q + 1, q + 17);
        let total = 0;
        for (let i = 0; i < 16; i++) total += counts[i];
        const values = d.subarray(q + 17, q + 17 + total);
        (tc ? acT : dcT)[th] = buildHuff(counts, values);
        q += 17 + total;
      }
    } else if (m === 0xdd) restart = (d[s] << 8) | d[s + 1];
    else if (m === 0xda) {
      const ns = d[s];
      const scomps = [];
      for (let i = 0; i < ns; i++) {
        const c = comps.find((x) => x.id === d[s + 1 + i * 2]);
        if (!c) throw new Error('bad scan');
        c.td = d[s + 2 + i * 2] >> 4;
        c.ta = d[s + 2 + i * 2] & 15;
        scomps.push(c);
      }
      p = decodeScan(d, e, scomps, comps, width, height, restart, qt, dcT, acT);
      continue;
    }
    p = e;
  }
  if (!width || !comps.length || !comps[0].dc.length) throw new Error('no image data');

  const hmax = Math.max(...comps.map((c) => c.h));
  const vmax = Math.max(...comps.map((c) => c.v));
  const at = (c: (typeof comps)[number], x: number, y: number) => {
    const bx = Math.min(c.bw - 1, Math.max(0, Math.floor((x * c.h) / hmax / 8)));
    const by = Math.min(c.bh - 1, Math.max(0, Math.floor((y * c.v) / vmax / 8)));
    return c.dc[by * c.bw + bx];
  };
  const rot = orientation >= 5;
  const toStored = (u: number, v: number): [number, number] => {
    switch (orientation) {
      case 2: return [(1 - u) * width, v * height];
      case 3: return [(1 - u) * width, (1 - v) * height];
      case 4: return [u * width, (1 - v) * height];
      case 5: return [v * width, u * height];
      case 6: return [v * width, (1 - u) * height];
      case 7: return [(1 - v) * width, (1 - u) * height];
      case 8: return [(1 - v) * width, u * height];
      default: return [u * width, v * height];
    }
  };
  return {
    width,
    height,
    orientation,
    shownWidth: rot ? height : width,
    shownHeight: rot ? width : height,
    rgbAt: (u, v) => {
      const [x, y] = toStored(Math.min(0.9999, Math.max(0, u)), Math.min(0.9999, Math.max(0, v)));
      const Y = at(comps[0], x, y);
      if (comps.length < 3) return [clamp255(Y), clamp255(Y), clamp255(Y)];
      const cb = at(comps[1], x, y) - 128;
      const cr = at(comps[2], x, y) - 128;
      return [clamp255(Y + 1.402 * cr), clamp255(Y - 0.344136 * cb - 0.714136 * cr), clamp255(Y + 1.772 * cb)];
    },
  };
}

const clamp255 = (x: number) => Math.max(0, Math.min(255, Math.round(x)));

function decodeScan(
  d: Uint8Array,
  start: number,
  scomps: { h: number; v: number; tq: number; td: number; ta: number; bw: number; bh: number; dc: Float32Array; pred: number }[],
  all: { h: number; v: number; bw: number; bh: number; dc: Float32Array }[],
  width: number,
  height: number,
  restart: number,
  qt: Int32Array[],
  dcT: Huff[],
  acT: Huff[],
): number {
  const hmax = Math.max(...all.map((c) => c.h));
  const vmax = Math.max(...all.map((c) => c.v));
  const mcusX = Math.ceil(width / (8 * hmax));
  const mcusY = Math.ceil(height / (8 * vmax));
  for (const c of all) {
    if (!c.dc.length) {
      c.bw = mcusX * c.h;
      c.bh = mcusY * c.v;
      c.dc = new Float32Array(c.bw * c.bh);
    }
  }
  let p = start;
  let buf = 0;
  let bits = 0;
  let hitMarker = false;
  const fill = () => {
    while (bits <= 24) {
      let b = 0;
      if (!hitMarker && p < d.length) {
        b = d[p];
        if (b === 0xff) {
          const n = d[p + 1];
          if (n === 0) p += 2;
          else {
            hitMarker = true;
            b = 0;
          }
        } else p++;
      }
      buf = (buf << 8) | b;
      bits += 8;
    }
  };
  const get = (n: number) => {
    if (bits < n) fill();
    const v = (buf >>> (bits - n)) & ((1 << n) - 1);
    bits -= n;
    return v;
  };
  const decode = (h: Huff) => {
    if (bits < 16) fill();
    const look = h.lookup[(buf >>> (bits - 9)) & 511];
    if (look >= 0) {
      bits -= look >> 8;
      return look & 255;
    }
    let code = 0;
    for (let len = 1; len <= 16; len++) {
      code = (code << 1) | ((buf >>> (bits - len)) & 1);
      if (code <= h.maxcode[len] && h.maxcode[len] >= 0 && code >= h.mincode[len]) {
        bits -= len;
        return h.values[h.valptr[len] + code - h.mincode[len]];
      }
    }
    throw new Error('bad huffman code');
  };
  const extend = (v: number, n: number) => (n === 0 ? 0 : v < 1 << (n - 1) ? v - (1 << n) + 1 : v);
  const block = (c: (typeof scomps)[number]) => {
    const t = decode(dcT[c.td]);
    const diff = t ? extend(get(t), t) : 0;
    c.pred += diff;
    const ac = acT[c.ta];
    for (let k = 1; k < 64; ) {
      const rs = decode(ac);
      const r = rs >> 4;
      const sz = rs & 15;
      if (sz === 0) {
        if (r === 15) {
          k += 16;
          continue;
        }
        break;
      }
      k += r;
      get(sz);
      k++;
    }
    return (c.pred * qt[c.tq][0]) / 8 + 128;
  };
  const single = scomps.length === 1;
  const total = single ? Math.ceil(width / 8 * scomps[0].h / hmax) * Math.ceil(height / 8 * scomps[0].v / vmax) : mcusX * mcusY;
  const perRow = single ? Math.ceil((width / 8) * scomps[0].h / hmax) : mcusX;
  for (let n = 0; n < total; n++) {
    if (restart && n > 0 && n % restart === 0) {
      // skip to the RST marker and reset
      bits = 0;
      buf = 0;
      hitMarker = false;
      while (p < d.length && !(d[p] === 0xff && d[p + 1] >= 0xd0 && d[p + 1] <= 0xd7)) p++;
      p += 2;
      for (const c of scomps) c.pred = 0;
    }
    const mx = n % perRow;
    const my = Math.floor(n / perRow);
    if (single) {
      const c = scomps[0];
      c.dc[my * c.bw + mx] = block(c);
    } else {
      for (const c of scomps) {
        for (let yy = 0; yy < c.v; yy++)
          for (let xx = 0; xx < c.h; xx++) {
            const v = block(c);
            c.dc[(my * c.v + yy) * c.bw + mx * c.h + xx] = v;
          }
      }
    }
  }
  // move to the next marker after the scan
  while (p < d.length && !(d[p] === 0xff && d[p + 1] !== 0 && !(d[p + 1] >= 0xd0 && d[p + 1] <= 0xd7))) p++;
  return p;
}

/**
 * Middle colour of a small round patch around a tap, so one odd block (a shine, a shadow,
 * a stray hair) doesn't decide it. `radius` is a fraction of the photo's shorter side.
 */
export function sampleAt(img: DcImage, u: number, v: number, radius = 0.012): [number, number, number] {
  const short = Math.min(img.shownWidth, img.shownHeight);
  const rPx = Math.max(8, radius * short);
  const step = 8; // one colour block
  const rs: number[] = [];
  const gs: number[] = [];
  const bs: number[] = [];
  for (let dy = -rPx; dy <= rPx; dy += step)
    for (let dx = -rPx; dx <= rPx; dx += step) {
      if (dx * dx + dy * dy > rPx * rPx) continue;
      const [r, g, b] = img.rgbAt(u + dx / img.shownWidth, v + dy / img.shownHeight);
      rs.push(r);
      gs.push(g);
      bs.push(b);
    }
  const mid = (a: number[]) => {
    const s = [...a].sort((x, y) => x - y);
    return s[Math.floor(s.length / 2)];
  };
  return [mid(rs), mid(gs), mid(bs)];
}
