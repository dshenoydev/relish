// Decode a PNG (8-bit, non-interlaced, grey/RGB/RGBA, as Chrome's screenshots are) to raw pixel bytes, so two
// screenshots can be compared by what they show rather than by how the encoder happened to pack them.
import zlib from "node:zlib";

export function pixels(buf) {
  if (buf.readUInt32BE(0) !== 0x89504e47) throw new Error("not a PNG");
  let off = 8, w = 0, h = 0, depth = 0, type = 0, interlace = 0;
  const idat = [];
  while (off < buf.length) {
    const len = buf.readUInt32BE(off), kind = buf.toString("ascii", off + 4, off + 8), data = buf.subarray(off + 8, off + 8 + len);
    if (kind === "IHDR") { w = data.readUInt32BE(0); h = data.readUInt32BE(4); depth = data[8]; type = data[9]; interlace = data[12]; }
    else if (kind === "IDAT") idat.push(data);
    else if (kind === "IEND") break;
    off += 12 + len;
  }
  if (depth !== 8 || interlace) throw new Error(`unsupported PNG (depth ${depth}, interlace ${interlace})`);
  const bpp = { 0: 1, 2: 3, 4: 2, 6: 4 }[type];
  if (!bpp) throw new Error(`unsupported PNG colour type ${type}`);
  const raw = zlib.inflateSync(Buffer.concat(idat)), stride = w * bpp, out = Buffer.alloc(stride * h);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)], src = y * (stride + 1) + 1, row = y * stride, up = row - stride;
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? out[row + x - bpp] : 0, b = y ? out[up + x] : 0, c = x >= bpp && y ? out[up + x - bpp] : 0;
      let v = raw[src + x];
      if (f === 1) v += a;
      else if (f === 2) v += b;
      else if (f === 3) v += (a + b) >> 1;
      else if (f === 4) { const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
      out[row + x] = v & 255;
    }
  }
  return { w, h, bpp, data: out };
}

/** true when two PNG buffers show exactly the same pixels */
export function samePixels(a, b) {
  if (a.equals(b)) return true;
  const A = pixels(a), B = pixels(b);
  if (A.w !== B.w || A.h !== B.h) return false;
  if (A.bpp === B.bpp) return A.data.equals(B.data);
  // different channel layouts: compare RGB, treating a missing alpha as opaque
  for (let i = 0, j = 0; i < A.data.length; i += A.bpp, j += B.bpp) {
    for (let k = 0; k < 3; k++) if (A.data[i + Math.min(k, A.bpp - 1)] !== B.data[j + Math.min(k, B.bpp - 1)]) return false;
    if ((A.bpp === 4 ? A.data[i + 3] : 255) !== (B.bpp === 4 ? B.data[j + 3] : 255)) return false;
  }
  return true;
}
