var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// node_modules/gifenc/dist/gifenc.js
var require_gifenc = __commonJS({
  "node_modules/gifenc/dist/gifenc.js"(exports) {
    var __defProp2 = Object.defineProperty;
    var __markAsModule = (target) => __defProp2(target, "__esModule", { value: true });
    var __export = (target, all) => {
      for (var name in all)
        __defProp2(target, name, { get: all[name], enumerable: true });
    };
    __markAsModule(exports);
    __export(exports, {
      GIFEncoder: () => GIFEncoder,
      applyPalette: () => applyPalette,
      default: () => src_default,
      nearestColor: () => nearestColor,
      nearestColorIndex: () => nearestColorIndex,
      nearestColorIndexWithDistance: () => nearestColorIndexWithDistance,
      prequantize: () => prequantize,
      quantize: () => quantize,
      snapColorsToPalette: () => snapColorsToPalette
    });
    var constants_default = {
      signature: "GIF",
      version: "89a",
      trailer: 59,
      extensionIntroducer: 33,
      applicationExtensionLabel: 255,
      graphicControlExtensionLabel: 249,
      imageSeparator: 44,
      signatureSize: 3,
      versionSize: 3,
      globalColorTableFlagMask: 128,
      colorResolutionMask: 112,
      sortFlagMask: 8,
      globalColorTableSizeMask: 7,
      applicationIdentifierSize: 8,
      applicationAuthCodeSize: 3,
      disposalMethodMask: 28,
      userInputFlagMask: 2,
      transparentColorFlagMask: 1,
      localColorTableFlagMask: 128,
      interlaceFlagMask: 64,
      idSortFlagMask: 32,
      localColorTableSizeMask: 7
    };
    function createStream(initialCapacity = 256) {
      let cursor = 0;
      let contents = new Uint8Array(initialCapacity);
      return {
        get buffer() {
          return contents.buffer;
        },
        reset() {
          cursor = 0;
        },
        bytesView() {
          return contents.subarray(0, cursor);
        },
        bytes() {
          return contents.slice(0, cursor);
        },
        writeByte(byte2) {
          expand(cursor + 1);
          contents[cursor] = byte2;
          cursor++;
        },
        writeBytes(data, offset = 0, byteLength = data.length) {
          expand(cursor + byteLength);
          for (let i = 0; i < byteLength; i++) {
            contents[cursor++] = data[i + offset];
          }
        },
        writeBytesView(data, offset = 0, byteLength = data.byteLength) {
          expand(cursor + byteLength);
          contents.set(data.subarray(offset, offset + byteLength), cursor);
          cursor += byteLength;
        }
      };
      function expand(newCapacity) {
        var prevCapacity = contents.length;
        if (prevCapacity >= newCapacity)
          return;
        var CAPACITY_DOUBLING_MAX = 1024 * 1024;
        newCapacity = Math.max(newCapacity, prevCapacity * (prevCapacity < CAPACITY_DOUBLING_MAX ? 2 : 1.125) >>> 0);
        if (prevCapacity != 0)
          newCapacity = Math.max(newCapacity, 256);
        const oldContents = contents;
        contents = new Uint8Array(newCapacity);
        if (cursor > 0)
          contents.set(oldContents.subarray(0, cursor), 0);
      }
    }
    var BITS = 12;
    var DEFAULT_HSIZE = 5003;
    var MASKS = [
      0,
      1,
      3,
      7,
      15,
      31,
      63,
      127,
      255,
      511,
      1023,
      2047,
      4095,
      8191,
      16383,
      32767,
      65535
    ];
    function lzwEncode(width, height, pixels, colorDepth, outStream = createStream(512), accum = new Uint8Array(256), htab = new Int32Array(DEFAULT_HSIZE), codetab = new Int32Array(DEFAULT_HSIZE)) {
      const hsize = htab.length;
      const initCodeSize = Math.max(2, colorDepth);
      accum.fill(0);
      codetab.fill(0);
      htab.fill(-1);
      let cur_accum = 0;
      let cur_bits = 0;
      const init_bits = initCodeSize + 1;
      const g_init_bits = init_bits;
      let clear_flg = false;
      let n_bits = g_init_bits;
      let maxcode = (1 << n_bits) - 1;
      const ClearCode = 1 << init_bits - 1;
      const EOFCode = ClearCode + 1;
      let free_ent = ClearCode + 2;
      let a_count = 0;
      let ent = pixels[0];
      let hshift = 0;
      for (let fcode = hsize; fcode < 65536; fcode *= 2) {
        ++hshift;
      }
      hshift = 8 - hshift;
      outStream.writeByte(initCodeSize);
      output(ClearCode);
      const length = pixels.length;
      for (let idx = 1; idx < length; idx++) {
        next_block: {
          const c = pixels[idx];
          const fcode = (c << BITS) + ent;
          let i = c << hshift ^ ent;
          if (htab[i] === fcode) {
            ent = codetab[i];
            break next_block;
          }
          const disp = i === 0 ? 1 : hsize - i;
          while (htab[i] >= 0) {
            i -= disp;
            if (i < 0)
              i += hsize;
            if (htab[i] === fcode) {
              ent = codetab[i];
              break next_block;
            }
          }
          output(ent);
          ent = c;
          if (free_ent < 1 << BITS) {
            codetab[i] = free_ent++;
            htab[i] = fcode;
          } else {
            htab.fill(-1);
            free_ent = ClearCode + 2;
            clear_flg = true;
            output(ClearCode);
          }
        }
      }
      output(ent);
      output(EOFCode);
      outStream.writeByte(0);
      return outStream.bytesView();
      function output(code) {
        cur_accum &= MASKS[cur_bits];
        if (cur_bits > 0)
          cur_accum |= code << cur_bits;
        else
          cur_accum = code;
        cur_bits += n_bits;
        while (cur_bits >= 8) {
          accum[a_count++] = cur_accum & 255;
          if (a_count >= 254) {
            outStream.writeByte(a_count);
            outStream.writeBytesView(accum, 0, a_count);
            a_count = 0;
          }
          cur_accum >>= 8;
          cur_bits -= 8;
        }
        if (free_ent > maxcode || clear_flg) {
          if (clear_flg) {
            n_bits = g_init_bits;
            maxcode = (1 << n_bits) - 1;
            clear_flg = false;
          } else {
            ++n_bits;
            maxcode = n_bits === BITS ? 1 << n_bits : (1 << n_bits) - 1;
          }
        }
        if (code == EOFCode) {
          while (cur_bits > 0) {
            accum[a_count++] = cur_accum & 255;
            if (a_count >= 254) {
              outStream.writeByte(a_count);
              outStream.writeBytesView(accum, 0, a_count);
              a_count = 0;
            }
            cur_accum >>= 8;
            cur_bits -= 8;
          }
          if (a_count > 0) {
            outStream.writeByte(a_count);
            outStream.writeBytesView(accum, 0, a_count);
            a_count = 0;
          }
        }
      }
    }
    var lzwEncode_default = lzwEncode;
    function rgb888_to_rgb565(r, g, b) {
      return r << 8 & 63488 | g << 2 & 992 | b >> 3;
    }
    function rgba8888_to_rgba4444(r, g, b, a) {
      return r >> 4 | g & 240 | (b & 240) << 4 | (a & 240) << 8;
    }
    function rgb888_to_rgb444(r, g, b) {
      return r >> 4 << 8 | g & 240 | b >> 4;
    }
    function clamp2(value, min, max) {
      return value < min ? min : value > max ? max : value;
    }
    function sqr(value) {
      return value * value;
    }
    function find_nn(bins, idx, hasAlpha) {
      var nn = 0;
      var err = 1e100;
      const bin1 = bins[idx];
      const n1 = bin1.cnt;
      const wa = bin1.ac;
      const wr = bin1.rc;
      const wg = bin1.gc;
      const wb = bin1.bc;
      for (var i = bin1.fw; i != 0; i = bins[i].fw) {
        const bin = bins[i];
        const n2 = bin.cnt;
        const nerr2 = n1 * n2 / (n1 + n2);
        if (nerr2 >= err)
          continue;
        var nerr = 0;
        if (hasAlpha) {
          nerr += nerr2 * sqr(bin.ac - wa);
          if (nerr >= err)
            continue;
        }
        nerr += nerr2 * sqr(bin.rc - wr);
        if (nerr >= err)
          continue;
        nerr += nerr2 * sqr(bin.gc - wg);
        if (nerr >= err)
          continue;
        nerr += nerr2 * sqr(bin.bc - wb);
        if (nerr >= err)
          continue;
        err = nerr;
        nn = i;
      }
      bin1.err = err;
      bin1.nn = nn;
    }
    function create_bin() {
      return {
        ac: 0,
        rc: 0,
        gc: 0,
        bc: 0,
        cnt: 0,
        nn: 0,
        fw: 0,
        bk: 0,
        tm: 0,
        mtm: 0,
        err: 0
      };
    }
    function create_bin_list(data, format) {
      const bincount = format === "rgb444" ? 4096 : 65536;
      const bins = new Array(bincount);
      const size = data.length;
      if (format === "rgba4444") {
        for (let i = 0; i < size; ++i) {
          const color = data[i];
          const a = color >> 24 & 255;
          const b = color >> 16 & 255;
          const g = color >> 8 & 255;
          const r = color & 255;
          const index = rgba8888_to_rgba4444(r, g, b, a);
          let bin = index in bins ? bins[index] : bins[index] = create_bin();
          bin.rc += r;
          bin.gc += g;
          bin.bc += b;
          bin.ac += a;
          bin.cnt++;
        }
      } else if (format === "rgb444") {
        for (let i = 0; i < size; ++i) {
          const color = data[i];
          const b = color >> 16 & 255;
          const g = color >> 8 & 255;
          const r = color & 255;
          const index = rgb888_to_rgb444(r, g, b);
          let bin = index in bins ? bins[index] : bins[index] = create_bin();
          bin.rc += r;
          bin.gc += g;
          bin.bc += b;
          bin.cnt++;
        }
      } else {
        for (let i = 0; i < size; ++i) {
          const color = data[i];
          const b = color >> 16 & 255;
          const g = color >> 8 & 255;
          const r = color & 255;
          const index = rgb888_to_rgb565(r, g, b);
          let bin = index in bins ? bins[index] : bins[index] = create_bin();
          bin.rc += r;
          bin.gc += g;
          bin.bc += b;
          bin.cnt++;
        }
      }
      return bins;
    }
    function quantize(rgba, maxColors, opts = {}) {
      const {
        format = "rgb565",
        clearAlpha = true,
        clearAlphaColor = 0,
        clearAlphaThreshold = 0,
        oneBitAlpha = false
      } = opts;
      if (!rgba || !rgba.buffer) {
        throw new Error("quantize() expected RGBA Uint8Array data");
      }
      if (!(rgba instanceof Uint8Array) && !(rgba instanceof Uint8ClampedArray)) {
        throw new Error("quantize() expected RGBA Uint8Array data");
      }
      const data = new Uint32Array(rgba.buffer);
      let useSqrt = opts.useSqrt !== false;
      const hasAlpha = format === "rgba4444";
      const bins = create_bin_list(data, format);
      const bincount = bins.length;
      const bincountMinusOne = bincount - 1;
      const heap = new Uint32Array(bincount + 1);
      var maxbins = 0;
      for (var i = 0; i < bincount; ++i) {
        const bin = bins[i];
        if (bin != null) {
          var d = 1 / bin.cnt;
          if (hasAlpha)
            bin.ac *= d;
          bin.rc *= d;
          bin.gc *= d;
          bin.bc *= d;
          bins[maxbins++] = bin;
        }
      }
      if (sqr(maxColors) / maxbins < 0.022) {
        useSqrt = false;
      }
      var i = 0;
      for (; i < maxbins - 1; ++i) {
        bins[i].fw = i + 1;
        bins[i + 1].bk = i;
        if (useSqrt)
          bins[i].cnt = Math.sqrt(bins[i].cnt);
      }
      if (useSqrt)
        bins[i].cnt = Math.sqrt(bins[i].cnt);
      var h, l, l2;
      for (i = 0; i < maxbins; ++i) {
        find_nn(bins, i, false);
        var err = bins[i].err;
        for (l = ++heap[0]; l > 1; l = l2) {
          l2 = l >> 1;
          if (bins[h = heap[l2]].err <= err)
            break;
          heap[l] = h;
        }
        heap[l] = i;
      }
      var extbins = maxbins - maxColors;
      for (i = 0; i < extbins; ) {
        var tb;
        for (; ; ) {
          var b1 = heap[1];
          tb = bins[b1];
          if (tb.tm >= tb.mtm && bins[tb.nn].mtm <= tb.tm)
            break;
          if (tb.mtm == bincountMinusOne)
            b1 = heap[1] = heap[heap[0]--];
          else {
            find_nn(bins, b1, false);
            tb.tm = i;
          }
          var err = bins[b1].err;
          for (l = 1; (l2 = l + l) <= heap[0]; l = l2) {
            if (l2 < heap[0] && bins[heap[l2]].err > bins[heap[l2 + 1]].err)
              l2++;
            if (err <= bins[h = heap[l2]].err)
              break;
            heap[l] = h;
          }
          heap[l] = b1;
        }
        var nb = bins[tb.nn];
        var n1 = tb.cnt;
        var n2 = nb.cnt;
        var d = 1 / (n1 + n2);
        if (hasAlpha)
          tb.ac = d * (n1 * tb.ac + n2 * nb.ac);
        tb.rc = d * (n1 * tb.rc + n2 * nb.rc);
        tb.gc = d * (n1 * tb.gc + n2 * nb.gc);
        tb.bc = d * (n1 * tb.bc + n2 * nb.bc);
        tb.cnt += nb.cnt;
        tb.mtm = ++i;
        bins[nb.bk].fw = nb.fw;
        bins[nb.fw].bk = nb.bk;
        nb.mtm = bincountMinusOne;
      }
      let palette2 = [];
      var k = 0;
      for (i = 0; ; ++k) {
        let r = clamp2(Math.round(bins[i].rc), 0, 255);
        let g = clamp2(Math.round(bins[i].gc), 0, 255);
        let b = clamp2(Math.round(bins[i].bc), 0, 255);
        let a = 255;
        if (hasAlpha) {
          a = clamp2(Math.round(bins[i].ac), 0, 255);
          if (oneBitAlpha) {
            const threshold = typeof oneBitAlpha === "number" ? oneBitAlpha : 127;
            a = a <= threshold ? 0 : 255;
          }
          if (clearAlpha && a <= clearAlphaThreshold) {
            r = g = b = clearAlphaColor;
            a = 0;
          }
        }
        const color = hasAlpha ? [r, g, b, a] : [r, g, b];
        const exists = existsInPalette(palette2, color);
        if (!exists)
          palette2.push(color);
        if ((i = bins[i].fw) == 0)
          break;
      }
      return palette2;
    }
    function existsInPalette(palette2, color) {
      for (let i = 0; i < palette2.length; i++) {
        const p = palette2[i];
        let matchesRGB = p[0] === color[0] && p[1] === color[1] && p[2] === color[2];
        let matchesAlpha = p.length >= 4 && color.length >= 4 ? p[3] === color[3] : true;
        if (matchesRGB && matchesAlpha)
          return true;
      }
      return false;
    }
    function euclideanDistanceSquared(a, b) {
      var sum = 0;
      var n;
      for (n = 0; n < a.length; n++) {
        const dx = a[n] - b[n];
        sum += dx * dx;
      }
      return sum;
    }
    function roundStep(byte2, step) {
      return step > 1 ? Math.round(byte2 / step) * step : byte2;
    }
    function prequantize(rgba, { roundRGB = 5, roundAlpha = 10, oneBitAlpha = null } = {}) {
      const data = new Uint32Array(rgba.buffer);
      for (let i = 0; i < data.length; i++) {
        const color = data[i];
        let a = color >> 24 & 255;
        let b = color >> 16 & 255;
        let g = color >> 8 & 255;
        let r = color & 255;
        a = roundStep(a, roundAlpha);
        if (oneBitAlpha) {
          const threshold = typeof oneBitAlpha === "number" ? oneBitAlpha : 127;
          a = a <= threshold ? 0 : 255;
        }
        r = roundStep(r, roundRGB);
        g = roundStep(g, roundRGB);
        b = roundStep(b, roundRGB);
        data[i] = a << 24 | b << 16 | g << 8 | r << 0;
      }
    }
    function applyPalette(rgba, palette2, format = "rgb565") {
      if (!rgba || !rgba.buffer) {
        throw new Error("quantize() expected RGBA Uint8Array data");
      }
      if (!(rgba instanceof Uint8Array) && !(rgba instanceof Uint8ClampedArray)) {
        throw new Error("quantize() expected RGBA Uint8Array data");
      }
      if (palette2.length > 256) {
        throw new Error("applyPalette() only works with 256 colors or less");
      }
      const data = new Uint32Array(rgba.buffer);
      const length = data.length;
      const bincount = format === "rgb444" ? 4096 : 65536;
      const index = new Uint8Array(length);
      const cache = new Array(bincount);
      const hasAlpha = format === "rgba4444";
      if (format === "rgba4444") {
        for (let i = 0; i < length; i++) {
          const color = data[i];
          const a = color >> 24 & 255;
          const b = color >> 16 & 255;
          const g = color >> 8 & 255;
          const r = color & 255;
          const key = rgba8888_to_rgba4444(r, g, b, a);
          const idx = key in cache ? cache[key] : cache[key] = nearestColorIndexRGBA(r, g, b, a, palette2);
          index[i] = idx;
        }
      } else {
        const rgb888_to_key = format === "rgb444" ? rgb888_to_rgb444 : rgb888_to_rgb565;
        for (let i = 0; i < length; i++) {
          const color = data[i];
          const b = color >> 16 & 255;
          const g = color >> 8 & 255;
          const r = color & 255;
          const key = rgb888_to_key(r, g, b);
          const idx = key in cache ? cache[key] : cache[key] = nearestColorIndexRGB(r, g, b, palette2);
          index[i] = idx;
        }
      }
      return index;
    }
    function nearestColorIndexRGBA(r, g, b, a, palette2) {
      let k = 0;
      let mindist = 1e100;
      for (let i = 0; i < palette2.length; i++) {
        const px2 = palette2[i];
        const a2 = px2[3];
        let curdist = sqr2(a2 - a);
        if (curdist > mindist)
          continue;
        const r2 = px2[0];
        curdist += sqr2(r2 - r);
        if (curdist > mindist)
          continue;
        const g2 = px2[1];
        curdist += sqr2(g2 - g);
        if (curdist > mindist)
          continue;
        const b2 = px2[2];
        curdist += sqr2(b2 - b);
        if (curdist > mindist)
          continue;
        mindist = curdist;
        k = i;
      }
      return k;
    }
    function nearestColorIndexRGB(r, g, b, palette2) {
      let k = 0;
      let mindist = 1e100;
      for (let i = 0; i < palette2.length; i++) {
        const px2 = palette2[i];
        const r2 = px2[0];
        let curdist = sqr2(r2 - r);
        if (curdist > mindist)
          continue;
        const g2 = px2[1];
        curdist += sqr2(g2 - g);
        if (curdist > mindist)
          continue;
        const b2 = px2[2];
        curdist += sqr2(b2 - b);
        if (curdist > mindist)
          continue;
        mindist = curdist;
        k = i;
      }
      return k;
    }
    function snapColorsToPalette(palette2, knownColors, threshold = 5) {
      if (!palette2.length || !knownColors.length)
        return;
      const paletteRGB = palette2.map((p) => p.slice(0, 3));
      const thresholdSq = threshold * threshold;
      const dim = palette2[0].length;
      for (let i = 0; i < knownColors.length; i++) {
        let color = knownColors[i];
        if (color.length < dim) {
          color = [color[0], color[1], color[2], 255];
        } else if (color.length > dim) {
          color = color.slice(0, 3);
        } else {
          color = color.slice();
        }
        const r = nearestColorIndexWithDistance(paletteRGB, color.slice(0, 3), euclideanDistanceSquared);
        const idx = r[0];
        const distanceSq = r[1];
        if (distanceSq > 0 && distanceSq <= thresholdSq) {
          palette2[idx] = color;
        }
      }
    }
    function sqr2(a) {
      return a * a;
    }
    function nearestColorIndex(colors, pixel, distanceFn = euclideanDistanceSquared) {
      let minDist = Infinity;
      let minDistIndex = -1;
      for (let j = 0; j < colors.length; j++) {
        const paletteColor = colors[j];
        const dist = distanceFn(pixel, paletteColor);
        if (dist < minDist) {
          minDist = dist;
          minDistIndex = j;
        }
      }
      return minDistIndex;
    }
    function nearestColorIndexWithDistance(colors, pixel, distanceFn = euclideanDistanceSquared) {
      let minDist = Infinity;
      let minDistIndex = -1;
      for (let j = 0; j < colors.length; j++) {
        const paletteColor = colors[j];
        const dist = distanceFn(pixel, paletteColor);
        if (dist < minDist) {
          minDist = dist;
          minDistIndex = j;
        }
      }
      return [minDistIndex, minDist];
    }
    function nearestColor(colors, pixel, distanceFn = euclideanDistanceSquared) {
      return colors[nearestColorIndex(colors, pixel, distanceFn)];
    }
    function GIFEncoder(opt = {}) {
      const { initialCapacity = 4096, auto = true } = opt;
      const stream = createStream(initialCapacity);
      const HSIZE = 5003;
      const accum = new Uint8Array(256);
      const htab = new Int32Array(HSIZE);
      const codetab = new Int32Array(HSIZE);
      let hasInit = false;
      return {
        reset() {
          stream.reset();
          hasInit = false;
        },
        finish() {
          stream.writeByte(constants_default.trailer);
        },
        bytes() {
          return stream.bytes();
        },
        bytesView() {
          return stream.bytesView();
        },
        get buffer() {
          return stream.buffer;
        },
        get stream() {
          return stream;
        },
        writeHeader,
        writeFrame(index, width, height, opts = {}) {
          const {
            transparent = false,
            transparentIndex = 0,
            delay = 0,
            palette: palette2 = null,
            repeat = 0,
            colorDepth = 8,
            dispose = -1
          } = opts;
          let first = false;
          if (auto) {
            if (!hasInit) {
              first = true;
              writeHeader();
              hasInit = true;
            }
          } else {
            first = Boolean(opts.first);
          }
          width = Math.max(0, Math.floor(width));
          height = Math.max(0, Math.floor(height));
          if (first) {
            if (!palette2) {
              throw new Error("First frame must include a { palette } option");
            }
            encodeLogicalScreenDescriptor(stream, width, height, palette2, colorDepth);
            encodeColorTable(stream, palette2);
            if (repeat >= 0) {
              encodeNetscapeExt(stream, repeat);
            }
          }
          const delayTime = Math.round(delay / 10);
          encodeGraphicControlExt(stream, dispose, delayTime, transparent, transparentIndex);
          const useLocalColorTable = Boolean(palette2) && !first;
          encodeImageDescriptor(stream, width, height, useLocalColorTable ? palette2 : null);
          if (useLocalColorTable)
            encodeColorTable(stream, palette2);
          encodePixels(stream, index, width, height, colorDepth, accum, htab, codetab);
        }
      };
      function writeHeader() {
        writeUTFBytes(stream, "GIF89a");
      }
    }
    function encodeGraphicControlExt(stream, dispose, delay, transparent, transparentIndex) {
      stream.writeByte(33);
      stream.writeByte(249);
      stream.writeByte(4);
      if (transparentIndex < 0) {
        transparentIndex = 0;
        transparent = false;
      }
      var transp, disp;
      if (!transparent) {
        transp = 0;
        disp = 0;
      } else {
        transp = 1;
        disp = 2;
      }
      if (dispose >= 0) {
        disp = dispose & 7;
      }
      disp <<= 2;
      const userInput = 0;
      stream.writeByte(0 | disp | userInput | transp);
      writeUInt16(stream, delay);
      stream.writeByte(transparentIndex || 0);
      stream.writeByte(0);
    }
    function encodeLogicalScreenDescriptor(stream, width, height, palette2, colorDepth = 8) {
      const globalColorTableFlag = 1;
      const sortFlag = 0;
      const globalColorTableSize = colorTableSize(palette2.length) - 1;
      const fields = globalColorTableFlag << 7 | colorDepth - 1 << 4 | sortFlag << 3 | globalColorTableSize;
      const backgroundColorIndex = 0;
      const pixelAspectRatio = 0;
      writeUInt16(stream, width);
      writeUInt16(stream, height);
      stream.writeBytes([fields, backgroundColorIndex, pixelAspectRatio]);
    }
    function encodeNetscapeExt(stream, repeat) {
      stream.writeByte(33);
      stream.writeByte(255);
      stream.writeByte(11);
      writeUTFBytes(stream, "NETSCAPE2.0");
      stream.writeByte(3);
      stream.writeByte(1);
      writeUInt16(stream, repeat);
      stream.writeByte(0);
    }
    function encodeColorTable(stream, palette2) {
      const colorTableLength = 1 << colorTableSize(palette2.length);
      for (let i = 0; i < colorTableLength; i++) {
        let color = [0, 0, 0];
        if (i < palette2.length) {
          color = palette2[i];
        }
        stream.writeByte(color[0]);
        stream.writeByte(color[1]);
        stream.writeByte(color[2]);
      }
    }
    function encodeImageDescriptor(stream, width, height, localPalette) {
      stream.writeByte(44);
      writeUInt16(stream, 0);
      writeUInt16(stream, 0);
      writeUInt16(stream, width);
      writeUInt16(stream, height);
      if (localPalette) {
        const interlace = 0;
        const sorted = 0;
        const palSize = colorTableSize(localPalette.length) - 1;
        stream.writeByte(128 | interlace | sorted | 0 | palSize);
      } else {
        stream.writeByte(0);
      }
    }
    function encodePixels(stream, index, width, height, colorDepth = 8, accum, htab, codetab) {
      lzwEncode_default(width, height, index, colorDepth, stream, accum, htab, codetab);
    }
    function writeUInt16(stream, short) {
      stream.writeByte(short & 255);
      stream.writeByte(short >> 8 & 255);
    }
    function writeUTFBytes(stream, text) {
      for (var i = 0; i < text.length; i++) {
        stream.writeByte(text.charCodeAt(i));
      }
    }
    function colorTableSize(length) {
      return Math.max(Math.ceil(Math.log2(length)), 1);
    }
    var src_default = GIFEncoder;
  }
});

// tools/profile.ts
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

// src/core/math.ts
var clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
var smooth = (v) => {
  v = clamp(v);
  return v * v * (3 - 2 * v);
};
var between = (t, start2, end) => smooth((t - start2) / (end - start2));
var TAU = Math.PI * 2;

// src/core/random.ts
function rng(seed) {
  return () => {
    seed = seed + 1831565813 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

// src/core/dither.ts
var BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
var bayer = (x, y) => (BAYER4[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

// src/core/palette.ts
var hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
var palette = (...colors) => colors.map(hex);
var mixRGB = (a, b, k) => [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * k);

// src/core/screen.ts
var Screen = class {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.data = new Uint8Array(width * height);
    this.cx1 = width;
    this.cy1 = height;
  }
  width;
  height;
  data;
  // Area where drawing is allowed (see clip). Whole screen by default.
  cx0 = 0;
  cy0 = 0;
  cx1;
  cy1;
  /** Reads the index of pixel (x, y). Outside the screen: returns 0. */
  get(x, y) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 0 || y < 0 || x >= this.width || y >= this.height) return 0;
    return this.data[y * this.width + x];
  }
  /** Writes a pixel. Coordinates are rounded, and anything outside the allowed area is ignored. */
  set(x, y, color) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < this.cx0 || y < this.cy0 || x >= this.cx1 || y >= this.cy1) return;
    this.data[y * this.width + x] = color;
  }
  /** Fills the whole screen with one colour. */
  fill(color) {
    this.data.fill(color);
  }
  /** Limits the next set() calls to a rectangle. clip() with no arguments gives back the whole screen. */
  clip(x0 = 0, y0 = 0, x1 = this.width, y1 = this.height) {
    this.cx0 = x0;
    this.cy0 = y0;
    this.cx1 = x1;
    this.cy1 = y1;
  }
};

// src/core/noise.ts
function noise(seed) {
  const r = rng(seed);
  const v = Array.from({ length: 4096 }, r);
  const ease = (f) => f * f * (3 - 2 * f);
  const at = (i, j) => v[i * 157 + j * 31 & 4095];
  const n1 = (x) => {
    const i = Math.floor(x), f = ease(x - i);
    return v[i & 4095] * (1 - f) + v[i + 1 & 4095] * f;
  };
  const n2 = (x, y) => {
    const i = Math.floor(x), j = Math.floor(y), fx = ease(x - i), fy = ease(y - j);
    const a = at(i, j) * (1 - fx) + at(i + 1, j) * fx;
    const b = at(i, j + 1) * (1 - fx) + at(i + 1, j + 1) * fx;
    return a * (1 - fy) + b * fy;
  };
  const fbm1 = (x, octaves = 5) => {
    let sum = 0, amp = 1, freq = 1, total = 0;
    for (let o = 0; o < octaves; o++) {
      sum += n1(x * freq) * amp;
      total += amp;
      amp *= 0.5;
      freq *= 2.03;
    }
    return sum / total;
  };
  const fbm2 = (x, y, octaves = 4) => {
    let sum = 0, amp = 1, freq = 1, total = 0;
    for (let o = 0; o < octaves; o++) {
      sum += n2(x * freq + o * 17, y * freq) * amp;
      total += amp;
      amp *= 0.5;
      freq *= 2.1;
    }
    return sum / total;
  };
  return { n1, n2, fbm1, fbm2 };
}

// src/core/tiny-font.ts
var GLYPHS = {
  A: ".#.|#.#|###|#.#|#.#",
  B: "##.|#.#|##.|#.#|##.",
  C: ".##|#..|#..|#..|.##",
  D: "##.|#.#|#.#|#.#|##.",
  E: "###|#..|##.|#..|###",
  F: "###|#..|##.|#..|#..",
  G: ".##|#..|#.#|#.#|.##",
  H: "#.#|#.#|###|#.#|#.#",
  I: "#|#|#|#|#",
  J: "..#|..#|..#|#.#|.#.",
  K: "#.#|#.#|##.|#.#|#.#",
  L: "#..|#..|#..|#..|###",
  M: "#...#|##.##|#.#.#|#...#|#...#",
  N: "#..#|##.#|#.##|#..#|#..#",
  O: ".#.|#.#|#.#|#.#|.#.",
  P: "##.|#.#|##.|#..|#..",
  Q: ".##.|#..#|#..#|#.#.|.#.#",
  R: "##.|#.#|##.|#.#|#.#",
  S: ".##|#..|.#.|..#|##.",
  T: "###|.#.|.#.|.#.|.#.",
  U: "#.#|#.#|#.#|#.#|###",
  V: "#.#|#.#|#.#|#.#|.#.",
  W: "#...#|#...#|#.#.#|##.##|#...#",
  X: "#.#|#.#|.#.|#.#|#.#",
  Y: "#.#|#.#|.#.|.#.|.#.",
  Z: "###|..#|.#.|#..|###",
  0: ".#.|#.#|#.#|#.#|.#.",
  1: ".#.|##.|.#.|.#.|###",
  2: "##.|..#|.#.|#..|###",
  3: "##.|..#|.#.|..#|##.",
  4: "#.#|#.#|###|..#|..#",
  5: "###|#..|##.|..#|##.",
  6: ".##|#..|###|#.#|###",
  7: "###|..#|.#.|.#.|.#.",
  8: "###|#.#|###|#.#|###",
  9: "###|#.#|###|..#|##.",
  " ": "..|..|..|..|.."
};
var rows = (ch) => (GLYPHS[ch.toUpperCase()] ?? GLYPHS[" "]).split("|");
function drawTiny(s, text, x, y, color) {
  for (const ch of text) {
    const g = rows(ch);
    g.forEach((row, dy) => [...row].forEach((p, dx) => p === "#" && s.set(x + dx, y + dy, color)));
    x += g[0].length + 1;
  }
}

// src/core/layer.ts
var NOTHING = 255;
function makeLayer(width, height, remember = 1) {
  const kept = /* @__PURE__ */ new Map();
  return {
    /** The remembered pixels (255 where nothing was drawn). */
    get(key, draw) {
      let s = kept.get(key);
      if (!s) {
        if (kept.size >= remember) kept.delete(kept.keys().next().value);
        s = new Screen(width, height);
        s.data.fill(NOTHING);
        draw(s);
        kept.set(key, s);
      }
      return s.data;
    },
    /** Draws it on a screen of the same size. */
    stamp(target, key, draw) {
      const data = this.get(key, draw);
      for (let i = 0; i < data.length; i++) if (data[i] !== NOTHING) target.data[i] = data[i];
    }
  };
}

// src/brand/signature.ts
var MOON = ["..111..", ".11....", "11...2.", "11..222", "11...2.", ".11...1", "..1111."];
var LETTERS = [
  ["#", "#", "#", "#", "#", "#", ".", "."],
  // l
  ["...", "...", "#.#", "#.#", "#.#", ".##", "..#", "##."],
  // y
  ["...", "...", "##.", "#.#", "#.#", "##.", "#..", "#.."],
  // p
  ["#..", "#..", "##.", "#.#", "#.#", "#.#", "...", "..."],
  // h
  [".....", ".....", "####.", "#.#.#", "#.#.#", "#.#.#", ".....", "....."],
  // m
  ["...", "...", ".#.", "###", "#..", ".##", "...", "..."],
  // e
  ["...", "...", "##.", "#.#", "#.#", "#.#", "...", "..."],
  // n
  ["...", "...", ".#.", "#.#", "#.#", ".#.", "...", "..."]
  // o
];
var SIGNATURE_W = 11 + LETTERS.reduce((w, l) => w + l[0].length + 1, -1);
function drawSignature(s, x, y, colors) {
  const draw = (ox, oy, text, moon) => {
    MOON.forEach((row, dy) => [...row].forEach((p, dx) => p !== "." && s.set(ox + dx, oy + dy, p === "2" ? text : moon)));
    let lx = ox + 11;
    for (const letter of LETTERS) {
      letter.forEach((row, dy) => [...row].forEach((p, dx) => p === "#" && s.set(lx + dx, oy + dy, text)));
      lx += letter[0].length + 1;
    }
  };
  draw(x + 1, y + 1, colors.shadow, colors.shadow);
  draw(x, y, colors.text, colors.moon);
}

// src/scenes/moonlit/landscape.ts
var SKY = 0;
var FAR = 12;
var MID = 18;
var NEAR = 24;
var SNOW = 30;
var LIGHT = 34;
var STAR = 39;
var MIST = 42;
var TREE = 44;
var BLOCK = 47;
var MOODS = {
  night: [
    "#05071a",
    "#070a20",
    "#0a0e27",
    "#0d122e",
    "#111735",
    "#151c3d",
    "#1a2246",
    "#20294f",
    "#273158",
    "#2f3a62",
    "#38446c",
    "#434f76",
    "#1c2550",
    "#232d59",
    "#2b3663",
    "#35416e",
    "#43507b",
    "#56638b",
    "#0f1636",
    "#141c40",
    "#1a234b",
    "#222d57",
    "#2d3965",
    "#3d4a77",
    "#080b1f",
    "#0b1027",
    "#10162f",
    "#161e3b",
    "#1f2948",
    "#2e3a5c",
    "#5b6894",
    "#7480aa",
    "#97a2c6",
    "#c2cae3",
    "#8e94ad",
    "#b4b8c9",
    "#d6d8e0",
    "#eeeee8",
    "#fffdf2",
    "#f4f2ff",
    "#8f9bd0",
    "#2a355f",
    "#33406c",
    "#3e4b78",
    "#04060f",
    "#070a18",
    "#141c34"
  ],
  dusk: [
    "#1d1033",
    "#2a1640",
    "#3a1c4c",
    "#4d2356",
    "#622a5d",
    "#7a3262",
    "#933b63",
    "#ad4762",
    "#c5575f",
    "#d96d5c",
    "#e88a5c",
    "#f2a865",
    "#4a2c5c",
    "#583465",
    "#6a3d6e",
    "#7f4977",
    "#985a80",
    "#b56f88",
    "#2c1a40",
    "#37204b",
    "#442857",
    "#533163",
    "#653c70",
    "#7c4b7d",
    "#170d24",
    "#1e122e",
    "#271838",
    "#311f44",
    "#3e2952",
    "#523664",
    "#b77a8e",
    "#d1909a",
    "#e8acaa",
    "#f8cdb9",
    "#f0905a",
    "#f6a965",
    "#fbc274",
    "#fedb8c",
    "#fff1b5",
    "#fff0e0",
    "#d9a3b5",
    "#5a2a5e",
    "#7a3f6a",
    "#8f4c74",
    "#0d0716",
    "#140a1f",
    "#3a2140"
  ],
  day: [
    "#2f6bb8",
    "#3574c0",
    "#3c7dc7",
    "#4486ce",
    "#4d90d4",
    "#579ad9",
    "#62a4de",
    "#6eaee2",
    "#7bb8e6",
    "#89c2ea",
    "#98cbed",
    "#a8d4ef",
    "#6f8fb8",
    "#7a9bc2",
    "#86a7cb",
    "#93b3d3",
    "#a2bfdb",
    "#b4cce3",
    "#3e5f7e",
    "#46698a",
    "#507596",
    "#5c82a2",
    "#6a90ae",
    "#7c9fbb",
    "#22382f",
    "#29433a",
    "#315046",
    "#3a5d51",
    "#456b5c",
    "#557c69",
    "#c8d6e6",
    "#dbe5f0",
    "#ebf1f7",
    "#ffffff",
    "#fff2c2",
    "#fff6d4",
    "#fffae4",
    "#fffdf0",
    "#ffffff",
    "#ffffff",
    "#ffffff",
    "#ffffff",
    "#b9cfe3",
    "#cbdcec",
    "#16281f",
    "#1d3328",
    "#3c5a44"
  ]
};
var moodPalette = (mood) => palette(...MOODS[mood]);
function makeLandscape({ width: W2, horizon: HZ2, frame = 1, stars = 160, pines = 110, seed = 0, custom }) {
  const nFar = noise(11 + seed), nMid = noise(23 + seed), nNear = noise(37 + seed), rock = noise(51 + seed);
  const edge = (x, k) => k * frame * Math.pow(Math.abs(x - W2 * 0.5) / (W2 * 0.5), 2.2);
  const ridgeFar = custom?.far ?? ((x) => HZ2 - 20 - 24 * Math.pow(nFar.fbm1(x / 60), 1.7) * 1.6 - edge(x, 26));
  const ridgeMid = custom?.main.ridge ?? ((x) => HZ2 - 10 - 20 * Math.pow(nMid.fbm1(x / 48 + 3), 1.6) * 1.5 - edge(x, 30));
  const ridgeNear = custom?.near ?? ((x) => HZ2 - 1 - 11 * nNear.fbm1(x / 34 + 7) * 1.5 - edge(x, 18));
  const r = rng(5 + seed);
  const STARS = custom?.stars ?? Array.from({ length: stars }, () => ({ x: r() * W2, y: Math.pow(r(), 1.4) * (HZ2 - 28), b: r(), k: 1 + Math.floor(r() * 3), p: r() * TAU }));
  const clusters = Array.from({ length: 9 }, () => r() * W2);
  const PINES = (custom?.pines ?? Array.from({ length: pines }, (_, i) => ({ x: clusters[i % 9] + (r() - 0.5) * 46, h: 5 + Math.floor(r() * 10), w: 0.3 + r() * 0.12, d: 1 + r() * 7 }))).sort((a, b) => a.d - b.d);
  function lightDir(src) {
    const lx = (src.x - W2 / 2) / (W2 / 2), ly = (src.y - HZ2) / HZ2;
    const len = Math.hypot(lx, ly, 0.9);
    return [lx / len, ly / len, 0.9 / len];
  }
  function lit(x, y, top, scale, L) {
    const h = (px, py) => rock.fbm2(px / scale, py / (scale * 0.7)) * 6 - (py - top) * 0.25;
    const dx = h(x + 1, y) - h(x - 1, y), dy = h(x, y + 1) - h(x, y - 1);
    const d = (-dx * L[0] - dy * L[1] + L[2]) / Math.hypot(dx, dy, 1);
    return clamp(d * 0.9 + 0.1);
  }
  function shade(x, y, ridge, scale, haze, L, power) {
    const top = ridge(x);
    const depth = clamp((y - top) / 22);
    let v = lit(x, y, top, scale, L) * (1 - depth * 0.5) * power;
    if (y - top < 1) v += 0.25 * power;
    v = v * (1 - haze) + haze * 0.55;
    return clamp(Math.floor(v * 5.99 + (bayer(x, y) - 0.5) * 0.7), 0, 5);
  }
  function litTall(x, y, top, L) {
    const down = y - top;
    const bend = (rock.fbm2(x / 30 + 9, y / 13) - 0.5) * (5 + down * 0.9);
    const slope = (ridgeMid(x + bend + 3) - ridgeMid(x + bend - 3)) / 6;
    const h = (px, py) => Math.abs(rock.fbm2(px / 15 + py / 60, py / 34 + 40) - 0.5) * 15 + rock.fbm2(px / 6, py / 4.5) * 4.2 - (py - top) * 0.25;
    const dx = h(x + 1, y) - h(x - 1, y) - clamp(slope, -1.6, 1.6) * 1.15, dy = h(x, y + 1) - h(x, y - 1);
    return clamp((-dx * L[0] - dy * L[1] + L[2]) / Math.hypot(dx, dy, 1) * 0.95 + 0.04);
  }
  function drawMain(s, x, B, L, power) {
    const top = ridgeMid(x), snow = custom.main.snow(x);
    for (let y = Math.floor(top); y < HZ2; y++) {
      const down = y - top, grain = bayer(x, y) - 0.5;
      const light = litTall(x, y, top, L);
      const rim = down < 1.5 ? 0.28 : 0;
      const edgeOfSnow = snow * (0.5 + rock.fbm2(x / 5, y / 14)) + (rock.fbm2(x / 2.5, y / 2.5) - 0.5) * 5;
      if (snow > 0 && down < edgeOfSnow) s.set(x, y, B + SNOW + clamp(Math.floor((light + rim) * power * 4.3 + grain * 0.6), 0, 3));
      else {
        const haze = 0.1 + 0.3 * clamp((y - (HZ2 - 40)) / 40);
        const v = (light * 1.25 * (1 - 0.3 * clamp(down / 60)) + rim) * power * (1 - haze) + haze * 0.5;
        s.set(x, y, B + MID + clamp(Math.floor(v * 5.99 + grain * 0.7), 0, 5));
      }
    }
  }
  function draw(s, t, o) {
    const B = o.base ?? 0, src = o.light, L = lightDir(src), power = o.power ?? 1;
    const w = TAU / o.loop;
    for (let y = 0; y < HZ2; y++)
      for (let x = 0; x < W2; x++) {
        let v = Math.pow(y / HZ2, 1.35) * 9.5;
        v += 3.2 * Math.exp(-Math.hypot(x - src.x, (y - src.y) * 1.1) / 34);
        v += 0.6 * Math.max(0, Math.sin(x * 0.02 + y * 0.09 + Math.sin(t * w)) * Math.sin(x * 7e-3 - y * 0.05));
        if (y < s.height && x < s.width) s.data[y * s.width + x] = B + SKY + clamp(Math.floor(v + bayer(x, y)), 0, 11);
      }
    if (o.stars !== false)
      for (const st of STARS) {
        if (Math.hypot(st.x - src.x, st.y - src.y) < 30) continue;
        const tw = Math.sin(t * w * st.k + st.p);
        s.set(st.x, st.y, B + STAR + (st.b > 0.93 && tw > 0 ? 0 : st.b > 0.6 ? 1 : 2));
        if (st.b > 0.985) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) s.set(st.x + a, st.y + b, B + STAR + 1);
      }
    for (let y = -src.r; y <= src.r; y++)
      for (let x = -src.r; x <= src.r; x++) {
        const d2 = (x * x + y * y) / (src.r * src.r);
        if (d2 > 1) continue;
        let l = (-x * 0.45 - y * 0.35) / src.r + Math.sqrt(1 - d2) * 0.75;
        if ([[-3, -2, 2.2], [3, 2, 1.8], [-1, 4, 1.4], [4, -4, 1.2]].some(([cx, cy, cr]) => Math.hypot(x - cx, y - cy) < cr * src.r / 8)) l -= 0.25;
        s.set(src.x + x, src.y + y, B + LIGHT + clamp(Math.floor(l * 4.2 + bayer(x, y) * 0.8), 0, 4));
      }
    for (let x = 0; x < W2; x++) {
      const tf = ridgeFar(x);
      const snowTop = HZ2 - 38;
      for (let y = Math.floor(tf); y < HZ2; y++) {
        const snowLine = tf < snowTop ? 2 + (snowTop - tf) * 0.5 : 0;
        if (!custom && y - tf < snowLine + (rock.fbm2(x / 5, y / 4) - 0.5) * 4)
          s.set(x, y, B + SNOW + clamp(Math.floor(lit(x, y, tf, 7, L) * power * 4.4 + (bayer(x, y) - 0.5) * 0.6), 0, 3));
        else s.set(x, y, B + FAR + shade(x, y, ridgeFar, 9, 0.45, L, power));
      }
      if (custom) drawMain(s, x, B, L, power);
      else for (let y = Math.floor(ridgeMid(x)); y < HZ2; y++) s.set(x, y, B + MID + shade(x, y, ridgeMid, 8, 0.2, L, power));
      for (let y = Math.floor(ridgeNear(x)); y < HZ2; y++) s.set(x, y, B + NEAR + shade(x, y, ridgeNear, 7, 0, L, power));
    }
    for (let y = HZ2 - 24; y < HZ2; y++)
      for (let x = 0; x < W2; x++) {
        const band = Math.exp(-(((y - (HZ2 - 14)) / 6) ** 2));
        const k = band * (custom ? 0.5 : 1) * (0.25 + 0.6 * rock.fbm2(x / 40 + Math.sin(t * w) * 0.4, y / 10));
        if (k > bayer(x, y) * 0.55 + 0.3) s.set(x, y, B + MIST + (k > 0.6 ? 1 : 0));
      }
    const rimSide = src.x < W2 / 2 ? -1 : 1;
    for (const p of PINES) {
      const base = Math.min(HZ2, ridgeNear(p.x) + p.d);
      for (let i = 0; i < p.h; i++) {
        const half = Math.floor((p.h - i) * p.w + (i % 3 === 1 ? 0.6 : 0));
        for (let dx = -half; dx <= half; dx++) {
          const rim = dx === half * rimSide && i > 1 && (i + Math.floor(p.x)) % 2 === 0;
          s.set(p.x + dx, base - 1 - i, B + TREE + (rim ? 2 : dx * rimSide < 0 ? 0 : 1));
        }
      }
      s.set(p.x, base - 1 - p.h, B + TREE);
    }
  }
  function drawWater(s, t, o) {
    const pace = o.pace ?? 6;
    const B = o.base ?? 0, w = TAU / o.loop, H = s.height;
    for (let y = HZ2; y < H; y++) {
      const d = y - HZ2, k = d / (H - HZ2);
      const src = HZ2 - 1 - Math.floor(d * 1.6);
      const shift = Math.round(Math.sin(d * 0.8 - t * w * pace) * (0.5 + k * 2.5));
      for (let x = 0; x < W2; x++) {
        let c = s.data[clamp(src, 0, HZ2 - 1) * W2 + clamp(x + shift, 0, W2 - 1)];
        const sway = Math.sin(d * 1.3 + t * w * 9) * (2 + d * 0.3);
        const glint = o.glitter !== false && Math.abs(x - o.light.x + sway) < 2 + d * 0.35 && (d + Math.floor(t * 4 % 48)) % 2 === 0;
        if (o.glitter === "fine") {
          const off = Math.abs(x - o.light.x) / (4 + d * 0.42), cell = Math.floor((x + d % 5 * 3) / (2 + d % 3));
          const wave = Math.sin(cell * 12.9898 + d * 78.233) * 0.5 + 0.5 + 0.3 * Math.sin(t * w * (pace + 2) + cell * 2.1 + d);
          if (off < 1 && wave > 0.55 + off * 0.5 + d % 2 * 0.22) c = B + LIGHT + clamp(Math.floor(3.4 - off * 2.4 - k), 0, 3);
        } else if (glint) c = B + LIGHT + clamp(3 - Math.floor(k * 3), 1, 3);
        s.data[y * W2 + x] = o.mirror ? o.mirror(c) : c + o.water;
      }
    }
  }
  return { draw, drawWater };
}

// src/scenes/profile/seasons.ts
var GROUND = BLOCK + 3;
var LEAF = GROUND + 6;
var ACCENT = LEAF + 5;
var COLORS = {
  winter: ["#4f678f", "#7389b0", "#9db0cf", "#c5d2e6", "#dfe8f3", "#f7fbff", "#7d93b8", "#9fb2cf", "#c0cee3", "#dde6f2", "#ffffff", "#eaf6fc", "#c4deec", "#5f86a8"],
  spring: ["#2f5a34", "#41733d", "#578c46", "#72a552", "#93be62", "#b9d67c", "#8a4a6c", "#b5688a", "#d98bab", "#f0b3c9", "#fddde6", "#ffffff", "#ffe066", "#ff9ec4"],
  summer: ["#3b5a26", "#587a2b", "#7f9b35", "#a9b647", "#cfc95c", "#ecdc84", "#2b5228", "#46722f", "#6f9238", "#9db146", "#cfcd66", "#ffd24a", "#ec5a3c", "#fff6d8"],
  autumn: ["#4a3322", "#664428", "#86592d", "#a67234", "#c28f43", "#dbb05c", "#6b2420", "#9c3a22", "#c95a26", "#e58a32", "#f6bd50", "#f6bd50", "#e0692b", "#b23a24"]
};
var gray = (c) => c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11;
var TINT = {
  day: (c) => c,
  dawn: (c) => [c[0] * 0.92 + 12, c[1] * 0.8 + 8, c[2] * 0.84 + 24],
  dusk: (c) => [c[0] * 0.86 + 10, c[1] * 0.58 + 4, c[2] * 0.62 + 24],
  night: (c) => {
    const g = gray(c), k = 0.62 + g / 255 * 0.5;
    return mixRGB(c, [g, g, g], 0.4).map((v, i) => v * k * [0.5, 0.56, 0.74][i] + [2, 4, 14][i]);
  }
};
var tint = (c, light) => TINT[light](c);
var byte = (c) => c.map((v) => Math.round(clamp(v, 0, 255)));
var SUMMER_HAZE = [255, 226, 150];
var warm = (c, i, light) => {
  const k = light === "night" ? 0 : i < 12 ? clamp((i - 3) / 8) * 0.5 : i < 18 ? 0.22 : 0;
  return byte(mixRGB(c, SUMMER_HAZE, light === "day" ? k : k * 0.4));
};
var lightPalette = (light, season) => season === "summer" ? basePalette(light).map((c, i) => warm(c, i, light)) : basePalette(light);
var basePalette = (light) => light === "dawn" ? moodPalette("dusk").map((c, i) => byte(mixRGB(c, moodPalette("day")[i], 0.55))) : moodPalette(light);
var seasonPalette = (season, light) => palette(...COLORS[season]).map((c) => byte(TINT[light](c)));
function makeSeason(o) {
  const { season, width: W2, horizon: HZ2, light: src } = o;
  const n = noise(37), grain = noise(83);
  const shore = (x) => HZ2 - 6 - 11 * n.fbm1(x / 34 + 7) - 8 * Math.pow(Math.abs(x - W2 / 2) / (W2 / 2), 2.2);
  const side = (x) => src.x < x ? -1 : 1;
  function drawSlopes(s) {
    const line = HZ2 - { winter: 34, spring: 30, summer: 40, autumn: 32 }[season];
    for (let y = line - 14; y < HZ2; y++)
      for (let x = 0; x < W2; x++) {
        const c = s.get(x, y);
        if (c < MID || c >= MID + 6) continue;
        const cover = (y - line) / 14 + (grain.fbm2(x / 9, y / 6) - 0.5) * 2.4;
        if (cover > bayer(x, y) * 0.5) s.set(x, y, GROUND + clamp(c - MID - (season === "winter" ? 1 : 0), 0, 5));
      }
  }
  function drawShore(s) {
    const lx = (src.x - W2 / 2) / (W2 / 2);
    for (let x = 0; x < W2; x++) {
      const top = shore(x);
      for (let y = Math.floor(top); y < HZ2; y++) {
        const h = (px, py) => grain.fbm2(px / 13, py / 5) * (season === "winter" ? 8 : 5);
        const dx = h(x + 1, y) - h(x - 1, y), dy = h(x, y + 1) - h(x, y - 1);
        let v = 0.52 - dx * lx * 0.5 + dy * 0.28 + (grain.fbm2(x / 2, y / 1.5) - 0.5) * 0.35 - (y - top) / 26;
        if (y - top < 1) v += 0.2;
        if (y === HZ2 - 1) v -= 0.3;
        s.set(x, y, GROUND + clamp(Math.floor(v * 6 + (bayer(x, y) - 0.5) * 0.7), 0, 5));
      }
    }
    if (season === "spring" || season === "summer") {
      const r = rng(season === "spring" ? 3 : 4);
      for (let i = 0; i < (season === "spring" ? 900 : 520); i++) {
        const x = Math.floor(r() * W2), top = shore(x), y = top + 2 + r() * (HZ2 - top - 3), kind = Math.floor(r() * 3);
        if (grain.fbm2(x / 16 + 50, y / 9) > 0.52) s.set(x, y, ACCENT + kind);
      }
    }
  }
  let now = 0;
  const bend = (p, up) => {
    const a = TAU * now / o.loop, gust = 0.55 + 0.45 * Math.sin(a * 2 - p.x / 60);
    return Math.round((Math.sin(a * 6 - p.x / 24 + p.seed) * 0.6 + (o.sway > 1 ? 0.7 : 0)) * gust * o.sway * up * up * clamp(p.h / 16, 0.5, 1.4));
  };
  function drawPine(s, p, base) {
    const r = rng(p.seed), w = 0.27 + r() * 0.07, lit = side(p.x);
    for (let i = 0; i < p.h; i++) {
      const lean = bend(p, i / p.h);
      const half = Math.floor((p.h - i) * w + (i % 3 === 1 ? 0.7 : 0));
      for (let dx = -half; dx <= half; dx++) {
        let c = TREE + (dx * lit < 0 ? 0 : 1);
        if (dx === half * lit && i > 1 && i % 2 === 0) c = TREE + 2;
        if (season === "winter") {
          const clump = grain.fbm2((p.x + dx) / 2.6 + p.seed, (base - i) / 1.7) + dx * lit / (half + 1) * 0.12 + i / p.h * 0.12;
          if (clump > 0.56) c = LEAF + clamp(Math.floor((clump - 0.5) * 16 + (dx * lit > 0 ? 1.4 : 0)), 0, 4);
        }
        s.set(p.x + dx + lean, base - 1 - i, c);
      }
    }
    s.set(p.x + bend(p, 1), base - 1 - p.h, season === "winter" ? LEAF + 4 : TREE);
  }
  function drawLeafy(s, p, base) {
    const r = rng(p.seed), R = p.h * 0.3, cy = base - p.h * 0.62, hue = r() * 2.2 - 1.1;
    for (let i = 0; i < p.h * 0.5; i++) s.set(p.x, base - 1 - i, TREE);
    const balls = [{ x: 0, y: -R * 0.5, r: R }, ...Array.from({ length: 4 }, () => ({ x: (r() - 0.5) * R * 2.1, y: (r() - 0.35) * R * 1.3, r: R * (0.55 + r() * 0.35) }))].sort((a, b) => b.y - a.y);
    const lit = side(p.x);
    for (const b of balls)
      for (let y = -Math.ceil(b.r); y <= b.r; y++)
        for (let x = -Math.ceil(b.r); x <= b.r; x++) {
          const q = Math.hypot(x, y) / b.r + (r() - 0.5) * 0.3;
          if (q > 1) continue;
          const v = 1.7 + (lit * x * 0.9 - y * 1.3) / b.r - (b.y + y) / R * 0.4 + (r() - 0.5) * 1.3 + (season === "autumn" ? hue : 0);
          s.set(p.x + b.x + x + bend(p, clamp((base - cy - b.y - y) / p.h)), cy + b.y + y, LEAF + clamp(Math.floor(v), 0, 4));
        }
  }
  const leafy = { winter: 0, spring: 0.5, summer: 0.6, autumn: 0.68 }[season];
  function drawTrees(s, t) {
    now = Math.floor(t * 5) / 5;
    for (const tree of [...o.trees].sort((a, b) => a.d - b.d)) {
      const p = { ...tree, h: Math.round(tree.h * tree.grown()) };
      if (p.h < 3) continue;
      const base = Math.min(HZ2, shore(p.x) + p.d);
      if (rng(p.seed + 500)() < leafy) drawLeafy(s, p, base);
      else drawPine(s, p, base);
    }
  }
  function drawLake(s, water, bottom = s.height) {
    const H = bottom, r = rng(21);
    if (season === "winter") {
      for (let y = HZ2; y < H; y++)
        for (let x = 0; x < W2; x++) {
          const d = (y - HZ2) / 34;
          const crack = Math.abs(grain.fbm2(x / 38 + 9, y / 9) - 0.5);
          const drift = grain.fbm2(x / 30, y / 4 + 30) + (0.16 - d * 0.1);
          if (drift > 0.56 + bayer(x, y) * 0.06) s.set(x, y, water + GROUND + clamp(Math.floor((drift - 0.5) * 11 + bayer(x, y) * 0.8), 1, 3));
          else if (crack < 7e-3) s.set(x, y, water + ACCENT);
          else if (drift > 0.5 + bayer(x, y) * 0.05) s.set(x, y, water + ACCENT + 2);
        }
    } else if (season !== "summer") {
      for (let i = 0; i < 260; i++) {
        const x = r() * W2, y = HZ2 + 2 + Math.pow(r(), 0.8) * (H - HZ2 - 2);
        if (grain.fbm2(x / 26 + 5, y / 5) < 0.5) continue;
        const c = season === "spring" ? LEAF + 3 + i % 2 : ACCENT + i % 3;
        s.set(x, y, c);
        if (y > HZ2 + 16) s.set(x + 1, y, c);
      }
    } else {
      for (let i = 0; i < 26; i++) {
        const x = W2 * (0.34 + r() * 0.34), y = HZ2 + 7 + r() * (H - HZ2 - 9), w = 2 + Math.floor((y - HZ2) / 8);
        for (let dx = -w; dx <= w; dx++) {
          s.set(x + dx, y, GROUND + 3);
          if (Math.abs(dx) < w) s.set(x + dx, y + 1, GROUND + 1);
        }
        if (i % 4 === 0) {
          s.set(x, y - 1, ACCENT + 2);
          s.set(x + 1, y - 1, ACCENT);
        }
      }
      if (bottom === s.height) for (let i = 0; i < 70; i++) {
        const x = W2 - Math.pow(r(), 1.6) * 70, h = 8 + r() * 20, lean = (r() - 0.5) * 6;
        for (let k = 0; k < h; k++) s.set(x + lean * (k / h) ** 2, H - 1 - k, k > h - 4 && i % 4 === 0 ? TREE : GROUND + clamp(Math.floor(k / h * 4 + r()), 0, 4));
      }
    }
  }
  const falling = rng(61);
  const LEAVES = Array.from({ length: 22 }, () => ({ tree: o.trees[Math.floor(falling() * o.trees.length)], p: falling(), k: 1 + Math.floor(falling() * 2), dx: falling() * 16 - 8, c: Math.floor(falling() * 3) }));
  function drawDrift(s, t, loop) {
    if (season !== "spring" && season !== "autumn") return;
    for (const f of LEAVES) {
      if (!f.tree) return;
      const fall = (f.p + t * f.k / loop) % 1, y = HZ2 - 20 + fall * 48;
      s.set(f.tree.x + f.dx + Math.sin(fall * 22) * 3 + fall * 9, y, LEAF + 2 + f.c);
    }
  }
  function drawBank(s, top, deep) {
    const r = rng(33);
    for (let x = 0; x < W2; x++) {
      const edge = top + 4 - 5 * n.fbm1(x / 22 + 40) - (season === "winter" ? 0 : r() * 2.5);
      for (let y = Math.floor(edge); y < s.height; y++) {
        const d = y - edge;
        const v = d < 1 ? 4.6 : d < 5 ? 3.4 - d * 0.5 + r() : 0.9 + (grain.fbm2(x / 20, y / 6) - 0.5) * 1.4;
        s.set(x, y, deep + GROUND + clamp(Math.floor(v + (bayer(x, y) - 0.5) * 0.6), 0, 5));
      }
    }
  }
  return { shore, drawSlopes, drawShore, drawTrees, drawLake, drawBank, drawDrift };
}

// src/scenes/profile/weather.ts
var isOvercast = (w) => w === "rain" || w === "snow" || w === "fog" || w === "storm";
var AIR = {
  clear: { gray: 0, power: 1 },
  wind: { gray: 0, power: 1 },
  cloudy: { gray: 0.12, power: 0.97 },
  rain: { gray: 0.5, power: 0.74 },
  snow: { gray: 0.42, power: 0.92 },
  fog: { gray: 0.45, power: 0.95 },
  storm: { gray: 0.72, power: 0.52 }
};
function weatherTint(c, weather, light, horizon = false) {
  const { power } = AIR[weather];
  const warm2 = horizon && (light === "dawn" || light === "dusk");
  const gray2 = AIR[weather].gray * (warm2 ? 0.35 : 1);
  const g = c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11;
  const p = light === "night" ? 1 - (1 - power) * 0.5 : warm2 ? 1 - (1 - power) * 0.7 : power;
  return mixRGB(c, weather === "storm" ? [g * 0.86, g * 0.94, g * 1.24] : [g * 0.93, g, g * 1.1], gray2).map((v) => Math.round(clamp(v * p, 0, 255)));
}
var CLOUD = 128;
var CLOUD_SHADES = 6;
function cloudPalette(PAL, weather, water, night) {
  const over = isOvercast(weather);
  const low = PAL[SKY + (over ? 3 : 5)], high = PAL[over ? SNOW + 1 : SNOW + 3];
  if (!over && night) {
    [mixRGB(PAL[SKY + 9], PAL[SNOW], 0.4), PAL[SNOW], mixRGB(PAL[SNOW], PAL[SNOW + 1], 0.5), PAL[SNOW + 1], mixRGB(PAL[SNOW + 1], PAL[SNOW + 2], 0.6), PAL[SNOW + 2]].forEach((c, i) => {
      PAL[CLOUD + i] = mixRGB(c, PAL[SKY + 8], 0.12).map(Math.round);
      PAL[CLOUD + CLOUD_SHADES + i] = mixRGB(PAL[CLOUD + i], PAL[water + SKY + 3], 0.4).map(Math.round);
    });
    return;
  }
  [0.24, 0.42, 0.58, 0.72, 0.86, over ? 0.94 : 1].forEach((k, i) => {
    PAL[CLOUD + i] = mixRGB(low, high, k).map(Math.round);
    PAL[CLOUD + CLOUD_SHADES + i] = mixRGB(PAL[water + SKY + (over ? 3 : 5)], PAL[water + (over ? SNOW + 1 : SNOW + 3)], k).map(Math.round);
  });
}
var FOG_LEVELS = [0.2, 0.38, 0.55, 0.7, 0.83, 0.93];
function mixFog(PAL, slots, sources) {
  const pale = mixRGB(PAL[SKY + 11], PAL[SNOW + 2], 0.35);
  const table = Uint8Array.from({ length: FOG_LEVELS.length * 256 }, (_, i) => i & 255);
  const wanted = FOG_LEVELS.flatMap((k, l) => sources.map((c) => ({ at: l * 256 + c, rgb: mixRGB(PAL[c], pale, k) })));
  const gap = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
  const best = wanted.map(() => ({ d: Infinity, slot: 0 }));
  let next = 0;
  for (const slot of slots) {
    PAL[slot] = wanted[next].rgb.map(Math.round);
    wanted.forEach((x, i) => {
      const d = gap(x.rgb, PAL[slot]);
      if (d < best[i].d) best[i] = { d, slot };
    });
    next = best.reduce((far, x, i) => x.d > best[far].d ? i : far, 0);
  }
  wanted.forEach((x, i) => table[x.at] = best[i].slot);
  return table;
}
function makeWeather(o) {
  const { weather, width: W2, horizon: HZ2, water, source: src } = o;
  const n = noise(o.weather === "storm" ? 141 : 127);
  const w = TAU / o.loop;
  const isSky = (c) => c < FAR || c >= LIGHT && c < MIST;
  const highLayer = makeLayer(W2, HZ2);
  function drawClouds(s, t) {
    if (weather === "clear") return;
    const drift = Math.round(Math.sin(t * TAU / o.total) * (weather === "wind" ? 26 : 13));
    const clouds = highLayer.get(drift, (l) => paintClouds(l, drift));
    for (let i = 0; i < clouds.length; i++) if (clouds[i] !== 255 && isSky(s.data[i])) s.data[i] = clouds[i];
  }
  function paintClouds(s, drift) {
    if (isOvercast(weather)) {
      const ramp = o.light === "night" ? [SKY + 3, SKY + 4, SKY + 5, SKY + 6, SKY + 7, SKY + 8, SKY + 9, SKY + 10] : [SKY + 3, SKY + 5, SKY + 6, SKY + 7, SKY + 8, SKY + 9, SKY + 10, SKY + 11, SNOW];
      const rough = { rain: 9, snow: 5, fog: 2.5, storm: 13 }[weather];
      for (let y = 0; y < HZ2; y++) for (let x = 0; x < W2; x++) {
        const h = (py) => n.fbm2((x + drift) / 58, py / (13 + py * 0.05) + 3, 5);
        const roll = (h(y) - h(y - 3)) * rough * 1.6 + (h(y) - 0.5) * rough * 0.7;
        const v = y / HZ2 * ramp.length * 0.62 + 1.6 - roll + (bayer(x + drift + 64, y) - 0.5) * 0.9;
        s.set(x, y, ramp[clamp(Math.floor(v), 0, ramp.length - 1)]);
      }
      return;
    }
    const windy = weather === "wind";
    const sx = windy ? 95 : 44, sy = windy ? 6.5 : 15, cover = windy ? 0.52 : 0.47;
    const body = (x, y) => n.fbm2((x + drift) / sx + 11, y / sy + 2, 5) - cover - Math.max(0, y - 74) / 110;
    for (let y = 0; y < HZ2; y++) for (let x = 0; x < W2; x++) {
      const d = body(x, y) - words(x, y);
      if (d < 0.036 * bayer(x + drift + 64, y)) continue;
      const a = Math.atan2(src.y - y, src.x - x);
      const lit = (d - body(x + Math.cos(a) * 3, y + Math.sin(a) * 3)) * 30 + (0.05 - d) * 6 + 2.6;
      s.set(x, y, CLOUD + clamp(Math.floor(lit + bayer(x + drift + 64, y) - 0.5), 0, 4));
    }
  }
  const words = (x, y) => o.captions && y < 30 ? 0.35 * clamp(1.6 - Math.min(x / 84, (W2 - x) / 58)) : 0;
  const PUFFS = {
    clear: [],
    fog: [],
    cloudy: [{ p: 0.62, y: 84, w: 52, h: 13 }, { p: 0.16, y: 104, w: 66, h: 11 }, { p: 0.4, y: 66, w: 36, h: 9 }],
    wind: [{ p: 0.1, y: 78, w: 74, h: 6 }, { p: 0.45, y: 98, w: 92, h: 6 }, { p: 0.75, y: 62, w: 66, h: 5 }],
    rain: [{ p: 0.72, y: 80, w: 70, h: 13 }, { p: 0.25, y: 100, w: 88, h: 11 }],
    storm: [{ p: 0.7, y: 74, w: 80, h: 15 }, { p: 0.2, y: 98, w: 96, h: 12 }],
    snow: [{ p: 0.72, y: 88, w: 74, h: 12 }, { p: 0.22, y: 104, w: 80, h: 9 }]
  }[weather];
  const lowLayers = PUFFS.map(() => makeLayer(W2, HZ2));
  function drawLowClouds(s, time) {
    PUFFS.forEach((c, k) => {
      const cx = Math.round((c.p + time * (weather === "wind" ? 2 : 1) / o.total) % 1 * (W2 + 2.6 * c.w) - 1.3 * c.w);
      const pixels = lowLayers[k].get(cx, (l) => paintPuff(l, c, k, cx));
      for (let i = 0; i < pixels.length; i++) if (pixels[i] !== 255) s.data[i] = pixels[i];
    });
  }
  function paintPuff(s, c, k, cx) {
    const body = (dx, dy) => {
      const v = dy > 0 ? dy / (c.h * 0.55) : dy / c.h;
      return 0.62 - (dx / c.w) ** 2 * 0.8 - v * v * 0.5 + (n.fbm2(dx / (c.h * 1.9) + 40 + k * 31, dy / (c.h * 0.8) + 50, 5) - 0.5) * 1.7;
    };
    for (let dy = -Math.ceil(c.h * 1.7); dy <= c.h; dy++) for (let dx = -Math.ceil(c.w * 1.3); dx <= c.w * 1.3; dx++) {
      const x = cx + dx, y = c.y + dy, d = body(dx, dy);
      if (x < 0 || x >= W2 || y >= HZ2 - 14 || d < 0.1 + 0.16 * bayer(dx + 256, dy + 64)) continue;
      const a = Math.atan2(src.y - y, src.x - x);
      const lit = (d - body(dx + Math.cos(a) * 3, dy + Math.sin(a) * 3)) * 5 + 2.7 - dy / c.h * 1.5;
      s.set(x, y, CLOUD + clamp(Math.floor(lit + bayer(dx + 256, dy + 64) - 0.5), 0, 5));
    }
  }
  function drawFog(s, t) {
    if (weather !== "fog") return;
    const drift = Math.round(Math.sin(t * TAU / o.total) * 24);
    const { height } = s;
    fogLayer ??= makeLayer(W2, height);
    const levels = fogLayer.get(drift, (l) => {
      for (let y = 40; y < height; y++) for (let x = 0; x < W2; x++) {
        const thick = y < HZ2 ? Math.pow(clamp((y - 40) / (HZ2 - 48)), 1.3) : clamp(1.05 - (y - HZ2) / 62);
        const k = thick * (0.3 + 1.05 * n.fbm2((x + drift) / 70, y / 11 + 20));
        const level = clamp(Math.floor(k * 1.15 * FOG_LEVELS.length + (bayer(x, y) - 0.5) * 0.9), 0, FOG_LEVELS.length);
        if (level > 0) l.set(x, y, level);
      }
    });
    for (let i = 0; i < levels.length; i++) if (levels[i] !== 255) s.data[i] = o.fog[(levels[i] - 1) * 256 + s.data[i]];
  }
  let fogLayer;
  const r = rng(77);
  const DROPS = Array.from({ length: weather === "storm" ? 110 : 85 }, () => ({ x: r() * (W2 + 60), p: r(), k: 14 + Math.floor(r() * 6), l: 4 + r() * 5, far: r() }));
  const RINGS = Array.from({ length: 26 }, () => ({ x: r() * W2, y: r(), p: r(), k: 4 + Math.floor(r() * 5) }));
  const FLAKES = Array.from({ length: 190 }, () => ({ x: r() * W2, p: r(), k: 1 + Math.floor(r() * 3), sway: r() * TAU, near: r() }));
  const BLOWN = Array.from({ length: 46 }, () => ({ x: r(), y: 60 + r() * 118, k: 2 + Math.floor(r() * 3), p: r() * TAU, c: Math.floor(r() * 5) }));
  const turn = (t, i, rate) => Math.floor(t * rate + i % 5 / 5) / rate;
  function drawRain(s, t, H) {
    const slant = weather === "storm" ? 0.55 : 0.28;
    for (const [i, d] of DROPS.entries()) {
      const y = (d.p + turn(t, i, 12.5) * d.k / o.loop) % 1 * (H + 20) - 10;
      for (let j = 0; j < d.l; j++) {
        const py = y - j, px = d.x - (y - j) * slant;
        if (d.far < 0.5 && j % 2) continue;
        s.set(px, py, d.far < 0.5 ? SKY + 9 : d.far < 0.85 ? SKY + 11 : SNOW + 1);
      }
    }
    for (const [i, g] of RINGS.entries()) {
      const age = (g.p + turn(t, i, 5) * g.k / o.loop) % 1, y = HZ2 + 4 + g.y * (H - HZ2 - 6), rad = 1 + age * (2 + g.y * 4);
      if (age > 0.85) continue;
      for (let a = 0; a < TAU; a += 0.35) s.set(g.x + Math.cos(a) * rad, y + Math.sin(a) * rad * 0.35, water + SKY + (age < 0.5 ? 11 : 9));
    }
  }
  const STRIKES = [
    { at: 0, x: 238, seed: 5, bolt: true },
    { at: 5.6, x: 96, seed: 14, bolt: true },
    { at: 7.3, x: 300, seed: 3, bolt: false },
    { at: 10.2, x: 270, seed: 23, bolt: true },
    { at: 10.75, x: 204, seed: 31, bolt: true },
    { at: 13.4, x: 60, seed: 8, bolt: false },
    { at: 15.8, x: 318, seed: 42, bolt: true },
    { at: 18.3, x: 128, seed: 52, bolt: false },
    { at: 19.1, x: 158, seed: 61, bolt: true },
    { at: 21.9, x: 226, seed: 77, bolt: true }
  ];
  function drawBolt(s, clock) {
    if (weather !== "storm") return;
    const time = clock % 48;
    for (const f of STRIKES) {
      const age = time - f.at * 2;
      if (age < -1e-3 || age > 0.45) continue;
      const bright = age < 0.12 || age > 0.2 && age < 0.32;
      const b = rng(f.seed);
      const free = (x, y) => isSky(s.get(x, y)) || s.get(x, y) === SNOW;
      const strike = (x, y, end, main2, way) => {
        while (y < end) {
          const run = 4 + Math.floor(b() * 9), lean = way * (0.5 + b() * 1.1);
          for (let i = 0; i < run && y < end; i++, y++) {
            x += lean;
            if (!free(x, y)) return;
            for (let k = 0; k <= Math.abs(lean); k++) s.set(x - k * way, y, STAR);
            if (main2 && y < end * 0.6) s.set(x + 1, y, STAR);
          }
          if (main2 && b() < 0.35) strike(x, y, y + 10 + b() * 22, false, way);
          way = -way;
        }
      };
      const size = f.bolt ? 1 : 1.5, power = bright ? 1.15 : 0.8;
      for (let y = 0; y < 70 * size; y++) for (let x = f.x - 95; x < f.x + 95; x++) {
        const glow = power - Math.hypot((x - f.x) / (62 * size), (y - 10) / (46 * size));
        const c = s.get(x, y);
        if (x >= 0 && x < W2 && glow > bayer(x, y) * 0.6 + 0.2 && c < SKY + 11) s.set(x, y, Math.min(SKY + 11, c + (glow > 0.75 ? 3 : 2)));
      }
      if (f.bolt && bright) strike(f.x, 12, HZ2, true, f.seed % 2 ? 1 : -1);
    }
  }
  function drawFall(s, t) {
    const H = s.height;
    if (weather === "rain" || weather === "storm") drawRain(s, t, H);
    if (weather === "snow")
      for (const [i, f] of FLAKES.entries()) {
        const now = turn(t, i, 10), y = (f.p + now * f.k / o.loop) % 1 * (H + 6) - 3, x = f.x + Math.sin(now * w * 2 + f.sway) * 3;
        s.set(x, y, f.near < 0.5 ? SNOW + 2 : SNOW + 3);
        if (f.near > 0.8) {
          s.set(x + 1, y, SNOW + 3);
          s.set(x, y + 1, SNOW + 2);
          s.set(x + 1, y + 1, SNOW + 2);
        }
      }
    if (weather === "wind") {
      const g = rng(9);
      for (let i = 0; i < 9; i++) {
        const y0 = 58 + g() * 74, x0 = (g() + turn(t, i, 12.5) * 2 / o.loop) % 1 * (W2 + 120) - 90, len = 34 + g() * 44, bend = 2 + g() * 3;
        for (let k = 0; k < len; k++) if (k % 9 !== 8) s.set(x0 + k, y0 + Math.sin(k / len * 4) * bend, SKY + 11);
      }
      for (let y = HZ2 + 3; y < H; y += 3)
        for (let x = 0; x < W2; x++) if (n.n2(x / 6 + y * 3 - Math.sin(turn(t, y, 2.5) * w) * 2, y) > 0.72) s.set(x, y, water + SKY + 11);
      for (const [i, b] of BLOWN.entries()) {
        const x = (b.x + turn(t, i, 12.5) * b.k / o.loop) % 1 * (W2 + 20) - 10, y = b.y + Math.sin(x / 26 + b.p) * 7;
        s.set(x, y, LEAF + clamp(b.c, 1, 4));
        s.set(x + 1, y + (b.c % 2 ? 0 : -1), LEAF + clamp(b.c, 1, 4));
      }
    }
  }
  return { drawClouds, drawLowClouds, drawBolt, drawFog, drawFall };
}

// src/scenes/profile/wildlife.ts
var FAIR = {
  winter: { dawn: ["swans"], day: ["swans"], dusk: ["fox"], night: ["fox"] },
  spring: { dawn: ["heron"], day: ["ducklings"], dusk: ["otter"], night: ["frog"] },
  summer: { dawn: ["heron"], day: ["koi", "frog", "dragonflies"], dusk: ["swans", "dragonflies"], night: ["frog", "fireflies"] },
  autumn: { dawn: ["heron"], day: ["ducks"], dusk: ["beaver"], night: ["otter"] }
};
function animalsFor(season, light, weather) {
  if (weather === "storm") return [];
  if (season === "winter") return weather === "snow" ? ["fox"] : FAIR.winter[light];
  if (weather === "rain") return light === "night" ? ["frog"] : season === "autumn" ? ["ducks"] : ["ducks", "frog"];
  if (weather === "fog") return light === "night" ? ["otter"] : ["heron"];
  if (weather === "wind") return FAIR[season][light].filter((a) => a !== "dragonflies" && a !== "fireflies" && a !== "heron");
  return FAIR[season][light];
}
var INKS = {
  G: "#2f7a4a",
  Y: "#f2b632",
  W: "#fbfaf5",
  w: "#c3cfdf",
  e: "#15131f",
  g: "#bdb7ae",
  d: "#8d8279",
  B: "#a5673c",
  D: "#3a322f",
  y: "#f7d757",
  O: "#f08a2c",
  k: "#2b2f3f",
  h: "#93a9c4",
  H: "#dbe5f0",
  l: "#4a3c34",
  F: "#6dbb3a",
  f: "#d3e680",
  R: "#dd6a2c",
  r: "#f6eadb",
  b: "#c79a6b",
  c: "#ecd5b0",
  n: "#2a1c18",
  T: "#5a3a28",
  q: "#fbf7a0",
  j: "#a9c94a"
  // fireflies: they make their own light, so nothing tints them
};
var LETTERS2 = Object.keys(INKS);
var WILD = 197;
var INKS_COUNT = LETTERS2.length;
var inkOf = (letter) => WILD + LETTERS2.indexOf(letter);
function wildlifePalette(light, water) {
  const own = { night: 0.38, dawn: 0.35, day: 0, dusk: 0.5 }[light];
  const lit = palette(...Object.values(INKS)).map((c, i) => "qj".includes(LETTERS2[i]) ? c : mixRGB(tint(c, light), c, own));
  return [...lit, ...lit.map((c) => mixRGB(water, c, 0.42))].map((c) => c.map((v) => Math.round(Math.min(255, v))));
}
var SPRITES = {
  duck: ["..........GG..", ".........GGGG.", ".........GeGYY", ".........GGGY.", ".........WWW..", "D.......BBBB..", "DDggggddBBBB..", ".DgggddddBBB..", "..gwwwwgBBB..."],
  hen: ["..........bb..", ".........bbbb.", ".........bebOO", ".........bbbO.", ".........bbb..", "T.......bbbb..", "TTbBbBbbbbbb..", ".TBbBbBBbbbb..", "..bbbbbbbbb..."],
  duckling: ["...yy.", "...yeO", "yyyyy.", ".yyyy."],
  swan: ["...........WWW..", "..........WWWWW.", "..........WWeWOO", "..........WWW.O.", "..........WW....", "..........WW....", "...........WW...", "..W.........WW..", ".WWW.wWWW...WWW.", "WWWWWWWWWWW.WWW.", ".WWWwwWWWWWWWWW.", "..wWWwwWWWWWWW..", "...wwWWWWWWWw..."],
  heron: ["......kkk.....", "....kkWWWW....", "..kk..WWeWOOOO", "......WWWW....", ".......WW.....", "......WW......", ".....WW.......", ".....WW.......", "......WW......", ".......WW.....", "...hhhhhWW....", "..hhHHHhhWW...", ".hhHHHHHhhW...", "hhHHHHHhhh....", "khhhhhhhh.....", "kk..hhh.......", ".....l.l......", ".....l.l......", ".....l.l......", ".....l.l......", ".....l.l......", ".....l.l......"],
  heronDown: ["..............", "..............", "..............", "......kkk.....", "....kkWWWW....", "..kk..WWeWOO..", "......WWWWOOO.", ".....WWW....O.", ".....WW.......", "......WW......", "...hhhhhWW....", "..hhHHHhhWW...", ".hhHHHHHhhW...", "hhHHHHHhhh....", "khhhhhhhh.....", "kk..hhh.......", ".....l.l......", ".....l.l......", ".....l.l......", ".....l.l......", ".....l.l......", ".....l.l......"],
  frogBlink: [".........", ".FFF.FFF.", ".FFFFFFF.", "FFfffffFF", "FFFfffFFF", "F.FF.FF.F"],
  frog: [".FF...FF.", ".FeF.FeF.", ".FFFFFFF.", "FFfffffFF", "FFFfffFFF", "F.FF.FF.F"],
  koi: [".....OOOO...", "...OOWWOOO..", "..OOOWWOOeO.", ".OOWWO..OOO.", ".OWWO.....O.", ".OOO........", "OOO.........", "O..O........"],
  otter: ["................BB.B..", "B....BB..BB....BBBBBB.", "BB...Bbccbb.bBBBBeBecn", ".BBB.bbccccbbBBBBBccc.", "..BBBBBBBBBBBBBBBBB..."],
  beaver: ["............B.B...", ".....BBBB..BBBBB..", "...BBBBBBBBBBBeBn.", "TTBBBBBBBBBBBBBcc.", "TTT.BBBBBBBBBBB..."],
  fox: ["..............R..R..", "..............RRRR..", ".............RRRRRR.", "r............RReRRRk", "rR..........RRRrrrr.", "rRR...RRRRRRRRRrr...", ".RRRRRRRRRRRRRRr....", "..RRRRRRRRRRRRR.....", "...RRRRRRRRRRRR.....", "....RRR.....RRR.....", "....RR.......RR.....", "....k.k......kk.....", "....k.k......k.k...."],
  foxStep: ["..............R..R..", "..............RRRR..", ".............RRRRRR.", "r............RReRRRk", "rR..........RRRrrrr.", "rRR...RRRRRRRRRrr...", ".RRRRRRRRRRRRRRr....", "..RRRRRRRRRRRRR.....", "...RRRRRRRRRRRR.....", "....RRR.....RRR.....", "...RR.R.....R.RR....", "...k...k...k...k....", "..k....k...k....k..."]
};
function makeWildlife(o) {
  const { width: W2, horizon: HZ2, colors: C, water } = o;
  const out = animalsFor(o.season, o.light, o.weather);
  const n = noise(91);
  function put(s, name, x, y, { flip = false, mirror = true, bottom = 999 } = {}) {
    const rows2 = SPRITES[name], h = rows2.length;
    rows2.forEach((row, j) => {
      const cells = flip ? [...row].reverse() : [...row];
      cells.forEach((p, i) => {
        if (p === ".") return;
        const c = C + LETTERS2.indexOf(p);
        if (y - h + 1 + j <= bottom) s.set(x + i, y - h + 1 + j, c);
        const d = h - 1 - j;
        if (mirror && d < h * 0.75 && bayer(x + i, y + d) > d / h - 0.1) s.set(x + i + (d % 3 === 1 ? 1 : 0), y + 1 + d, c + LETTERS2.length);
      });
    });
  }
  const light = water + SKY + 11;
  let tick = 0;
  function ripples(s, cx, y, r, rows2 = 3) {
    for (let k = 0; k < rows2; k++) {
      const half = r + k * 3 + (tick % 4 === k ? 1 : 0);
      for (let x = -half; x <= half; x++)
        if (Math.abs(x) > r * 0.45 + k * 2 && n.n1((x + k * 17) / 2.5 + tick % (o.loop * 4) * 0.7) > 0.42) s.set(cx + x, y + k * 2, light);
    }
  }
  function wake(s, x, y, length, way) {
    for (let i = 0; i < length; i++) if (n.n1(i / 3 - tick * 0.4 + 60) > 0.3) {
      s.set(x - i * way, y + 1 + i * 0.14, light);
      if (i % 5 !== 0) s.set(x - i * 0.9 * way, y - 1 - i * 0.05, light);
    }
  }
  function ring(s, cx, cy, age, size) {
    if (age <= 0 || age >= 1) return;
    for (let a = 0; a < TAU; a += 0.5 / (1 + age * size * 0.4)) if (age < 0.6 || Math.floor(a * 5) % 2) s.set(cx + Math.cos(a) * size * age, cy + Math.sin(a) * size * age * 0.3, light);
  }
  function patrol(t, mid, half, delay = 0) {
    const a = TAU * (t - delay) / o.loop;
    return { x: Math.round(mid - half * Math.cos(a)), way: Math.sin(a) >= 0 ? 1 : -1, speed: Math.abs(Math.sin(a)) };
  }
  const bob = (t, p = 0) => Math.sin(TAU * t * 7 / o.loop + p) > 0.55 ? 1 : 0;
  function pool(s, cx, cy, rx, ry) {
    for (let y = -ry - 1; y <= ry + 1; y++)
      for (let x = -rx - 3; x <= rx + 3; x++) {
        const d = Math.hypot(x / rx, y / ry) + (n.fbm2((cx + x) / 9, (cy + y) / 3) - 0.5) * 0.45;
        if (d < 0.94) s.set(cx + x, cy + y, water + SKY + 3 + (d + bayer(x + 99, y + 99) * 0.4 > 0.8 ? 1 : 0));
        else if (d < 1.1) s.set(cx + x, cy + y, water + GROUND + (y < 0 ? 5 : 4));
      }
  }
  function pad(s, cx, y, half) {
    for (let x = -half; x <= half; x++) {
      s.set(cx + x, y, GROUND + 4);
      if (Math.abs(x) < half) s.set(cx + x, y + 1, GROUND + 2);
      if (Math.abs(x) < half - 2) s.set(cx + x, y + 2, GROUND);
    }
  }
  const X = o.light === "dusk" ? -112 : 0;
  function swim(s, name, t, mid, half, y, { delay = 0, trail = 0 } = {}) {
    const m = patrol(t, mid, half, delay * (o.loop / 12)), w = SPRITES[name][0].length;
    if (trail) wake(s, m.x - m.way * (w / 2 - 2), y, trail * m.speed, m.way);
    put(s, name, m.x - Math.floor(w / 2), y + bob(t, delay * 3), { flip: m.way < 0 });
    return m;
  }
  const draw = {
    ducks(s, t) {
      swim(s, "hen", t, 246, 26, 167, { delay: 0.9, trail: 22 });
      swim(s, "duck", t, 226, 30, 175, { trail: 28 });
    },
    ducklings(s, t) {
      for (let i = 4; i > 0; i--) swim(s, "duckling", t, 214, 36, 178 + i % 2, { delay: 0.35 + i * 0.62, trail: 5 });
      swim(s, "hen", t, 214, 36, 175, { trail: 18 });
    },
    swans(s, t) {
      const winter = o.season === "winter", half = winter ? 9 : 20;
      if (winter) pool(s, X + 236, 176, 46, 9);
      const a = swim(s, "swan", t, X + 218, half, 174), b = swim(s, "swan", t, X + 252, half * 0.7, 177, { delay: 6 });
      ripples(s, a.x, 177, 9, 2);
      ripples(s, b.x, 180, 9, 2);
    },
    heron(s, t) {
      put(s, t > 7.4 && t < 9 ? "heronDown" : "heron", 262, 184);
      ripples(s, 268, 185, 5, 2);
      if (t > 7.6) ring(s, 279, 184, (t - 7.6) / 1.4, 9);
    },
    frog(s, t) {
      pad(s, 296, 180, 9);
      const blink = [1.1, 6.3, 6.6, 10.2].some((b) => t >= b && t < b + 0.16);
      put(s, blink ? "frogBlink" : "frog", 292, 180, { mirror: false });
      for (const croak of [5.6, 8.4]) for (const late of [0, 0.35]) ring(s, 296, 182, (t - croak - late) / 1.5, 22);
    },
    koi(s, t) {
      const LEAPS = [{ at: 6, x: 196, way: 1 }, { at: 9.6, x: 252, way: -1 }], water0 = 174;
      const leap = LEAPS.find((l) => t >= l.at && t < l.at + 1.1);
      if (!leap) {
        const m = patrol(t, 224, 30);
        for (let i = -5; i <= 5; i++) for (let k = 0; k < (Math.abs(i) < 3 ? 2 : 1); k++) s.set(m.x + i, water0 + 3 + k + Math.sin(t * TAU + i) * 0.5, C + LETTERS2.length + LETTERS2.indexOf(i % 4 === 1 ? "W" : "O"));
      }
      for (const l of LEAPS) {
        const k = (t - l.at) / 1.1, out2 = l.x + 34 * l.way;
        ring(s, l.x, water0, (t - l.at) / 1.5, 13);
        ring(s, out2, water0, (t - l.at - 1) / 1.6, 16);
        if (k >= 0 && k < 1) put(s, "koi", Math.round(l.x + 34 * l.way * k - 6), Math.round(water0 + 6 - 78 * k * (1 - k)), { flip: l.way < 0, mirror: false, bottom: water0 });
        for (const [x0, at] of [[l.x, l.at], [out2, l.at + 1]]) {
          const age = (t - at) / 0.55;
          if (age > 0 && age < 1) for (let i = -3; i <= 3; i++) s.set(x0 + i * 3.2 * age, water0 - (14 - Math.abs(i) * 2.5) * 4 * age * (1 - age), STAR);
        }
      }
    },
    otter(s, t) {
      const m = swim(s, "otter", t, X + 217, 22, 174);
      ripples(s, m.x, 177, 13, 2);
    },
    beaver(s, t) {
      swim(s, "beaver", t, X + 222, 34, 173, { trail: 46 });
    },
    fox(s, t) {
      const m = patrol(t, X + 228, 44), step = m.speed > 0.15 && Math.floor(t * 3) % 2;
      for (let i = -44; i <= 44; i += 7) {
        s.set(X + 228 + i, 177 + Math.abs(i / 7) % 2, water + GROUND);
        s.set(X + 229 + i, 177 + Math.abs(i / 7) % 2, water + GROUND);
      }
      put(s, step ? "foxStep" : "fox", m.x - 10, 176, { flip: m.way < 0 });
    },
    dragonflies(s, t) {
      const a = TAU * t / o.loop;
      [[182, 158, 0], [312, 162, 2]].forEach(([x0, y0, p]) => {
        const x = Math.round(x0 + 20 * Math.sin(a * 2 + p + 0.9 * Math.sin(a * 4))), y = Math.round(y0 + 6 * Math.sin(a * 3 + p));
        for (let i = 0; i < 6; i++) s.set(x + i, y, C + LETTERS2.indexOf(i > 4 ? "e" : "h"));
        const wings = Math.floor(t * 12) % 2 ? [[3, -1], [2, -2], [4, -1], [5, -2]] : [[3, 1], [2, 1], [4, 1], [4, -1]];
        for (const [i, k] of wings) s.set(x + i, y + k, C + LETTERS2.indexOf("W"));
      });
    },
    fireflies(s, t) {
      const r = rng(8), a = TAU * t / o.loop;
      for (let i = 0; i < 34; i++) {
        const p = r() * TAU, k = 2 + Math.floor(r() * 3), x = 8 + r() * (W2 - 16) + Math.sin(a + p) * 9, y = HZ2 - 22 + r() * 54 + Math.sin(a * 2 + p) * 4;
        const glow = Math.sin(a * k + p);
        if (glow < -0.35) continue;
        if (glow > 0.45) for (const [i2, k2] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) s.set(x + i2, y + k2, C + LETTERS2.indexOf("j"));
        s.set(x, y, C + LETTERS2.indexOf(glow > 0.1 ? "q" : "j"));
      }
    }
  };
  return {
    draw(s, t) {
      tick = Math.floor(clamp(t, 0, o.loop) * 2.5);
      out.forEach((a) => draw[a](s, t));
    }
  };
}

// src/scenes/profile/skylife.ts
function passersFor(season, light, weather) {
  const out = [];
  const dry = weather === "clear" || weather === "cloudy" || weather === "wind", calm = dry && weather !== "wind";
  const low = light === "dawn" || light === "dusk";
  if (dry && light !== "night" && (season === "autumn" || season === "spring")) out.push("geese");
  if (dry && season === "summer" && light !== "night") out.push("swallows");
  if (dry && light === "day" && season !== "spring") out.push("eagle");
  if (calm && (light === "dusk" || light === "night") && (season === "summer" || season === "autumn")) out.push("bats");
  if (calm && light === "day" && (season === "spring" || season === "summer")) out.push("butterflies");
  if (weather !== "storm" && weather !== "rain" && low && season !== "summer") out.push("deer");
  if (weather === "clear" && light === "night") out.push("shootingStar");
  if (season === "winter" && weather !== "storm" && weather !== "rain") out.push("snowfall");
  return out;
}
var GOOSE = [["#...#", ".#.#.", "..#.."], [".....", "##.##", "..#.."], [".....", "..#..", "##.##"]];
var SWALLOW = [["#..#", ".##."], ["....", "####"]];
var BAT = [["#.#.#", ".###."], ["..#..", "#####"], [".###.", "#...#"]];
var EAGLE = ["##.....##", "..##.##..", "...###...", "....#...."];
var DEER = {
  up: [".........b.b..", "..........b...", ".........BBB..", ".........BBBBn", ".........BB...", "c.......BBB...", ".BBBBBBBBBB...", ".BBBBBBBBBB...", ".BBBBBBBBB....", ".BB.....BB....", ".T.T....T.T...", ".T.T....T.T...", ".T.T....T.T..."],
  down: ["..............", "..............", "..............", "..............", "..............", "c.............", ".BBBBBBBBB....", ".BBBBBBBBBB...", ".BBBBBBBBBBB..", ".BB.....BBBBb.", ".T.T....T.BBBb", ".T.T....T.TBB.", ".T.T....T.T.n."]
};
function makeSkylife(o) {
  const { season, width: W2, horizon: HZ2, loop, total } = o;
  const out = passersFor(season, o.light, o.weather);
  const dark = o.light === "night" ? SKY + 9 : BLOCK + 2;
  const stamp = (s, rows2, x, y, color) => rows2.forEach((row, j) => [...row].forEach((p, i) => p === "#" && s.set(Math.round(x) + i, Math.round(y) + j, color)));
  const draw = {
    geese(s, _t, time) {
      const way = season === "autumn" ? -1 : 1, DUR = 15, r = rng(4);
      for (const start2 of [9]) {
        const k = (time - start2) / DUR;
        if (k < 0 || k > 1) continue;
        const lead = way > 0 ? -10 + k * (W2 + 100) : W2 + 10 - k * (W2 + 100);
        for (let i = 0; i < 11; i++) {
          const rank = Math.ceil(i / 2), arm = i % 2 ? 1 : -1, p = r() * 3;
          const x = lead - way * rank * 7.5 + Math.sin(time * 0.9 + i) * 0.8, y = 48 + rank * (arm > 0 ? 3.6 : -2.8) + Math.sin(time * 0.7 + i * 0.6) * 1.2;
          stamp(s, GOOSE[[0, 1, 2, 1][Math.floor(time * 7 + p) % 4]], x, y, dark);
        }
      }
    },
    swallows(s, _t, time) {
      [7, 12.5, 23, 35, 41, 58, 63.5, 78, 88].forEach((start2, n) => {
        const way = n % 2 ? -1 : 1;
        for (let i = 0; i < 3 + n % 2; i++) {
          const k = (time - start2 - i * 0.22) / 3.4;
          if (k < 0 || k > 1) continue;
          const x = way > 0 ? k * (W2 + 20) - 10 : W2 + 10 - k * (W2 + 20), y = 92 + i * 7 + Math.sin(k * 9 + n + i) * 16 + Math.sin(k * 3.1) * 26;
          stamp(s, SWALLOW[k * 14 % 3 < 1.4 ? Math.floor(time * 10 + i) % 2 : 1], x, y, dark);
        }
      });
    },
    eagle(s, _t, time) {
      const a = TAU * time * Math.round(total / 12) / total;
      const x = 272 + Math.cos(a) * 38, y = 58 + Math.sin(a) * 9, turned = Math.abs(Math.sin(a)) > 0.86;
      stamp(s, turned ? EAGLE.map((row) => row.slice(1, 8)) : EAGLE, x - 4, y, dark);
    },
    bats(s, t, time) {
      const a = TAU * t / loop;
      for (let i = 0; i < 5; i++) {
        const x = 250 + Math.sin(a * (2 + i % 2) + i * 1.7) * 92 + Math.sin(a * 7 + i) * 8, y = 100 + Math.sin(a * 3 + i * 2.3) * 17 + Math.sin(a * 11 + i) * 5;
        stamp(s, BAT[[0, 1, 2, 1][Math.floor(time * 10 + i) % 4]], x, y, dark);
      }
    },
    butterflies(s, t, time) {
      const a = TAU * t / loop;
      [[60, "Y"], [128, "W"], [204, "O"], [292, "W"], [246, "Y"]].forEach(([x0, c], i) => {
        const x = Math.round(Number(x0) + Math.sin(a * 2 + i * 2) * 14 + Math.sin(a * 5 + i) * 4), y = Math.round(HZ2 - 13 + Math.sin(a * 3 + i) * 5 + Math.sin(a * 9 + i) * 2);
        const open = Math.floor(time * 8 + i) % 2;
        s.set(x, y, dark);
        s.set(x - 1, y - 1, inkOf(String(c)));
        s.set(x + 1, y - 1, inkOf(String(c)));
        if (open) {
          s.set(x - 2, y - 1, inkOf(String(c)));
          s.set(x + 2, y - 1, inkOf(String(c)));
          s.set(x - 1, y, inkOf(String(c)));
          s.set(x + 1, y, inkOf(String(c)));
        }
      });
    },
    deer(s, t) {
      const x0 = 196, y0 = Math.round(o.shore(x0 + 6) + 5), rows2 = t > 4 && t < 9.2 ? DEER.down : DEER.up;
      rows2.forEach((row, j) => [...row].forEach((p, i) => p !== "." && s.set(x0 + i, y0 - rows2.length + 1 + j, inkOf(p))));
      if (t > 10 && t < 10.3) s.set(x0 + 8, y0 - 11, inkOf("B"));
    },
    shootingStar(s, _t, time) {
      for (const [at, x0, y0, way] of [[8.6, 214, 14, 1], [27.3, 330, 34, -1], [52.4, 96, 44, 1], [77.8, 250, 26, 1]]) {
        const k = (time - at) / 0.8;
        if (k < 0 || k > 1) continue;
        const head = k * 74;
        for (let i = 0; i < 26 * Math.sin(k * Math.PI); i++) {
          const x = x0 + way * (head - i), y = y0 + (head - i) * 0.36, c = s.get(x, y);
          if (c < 12 || c >= LIGHT && c < STAR + 3) s.set(x, y, STAR + (i < 6 ? 0 : i < 14 ? 1 : 2));
        }
      }
    },
    snowfall(s, _t, time) {
      const r = rng(19);
      for (let start2 = 7; start2 + 2 < total; start2 += 4.5) {
        const tree = o.trees[Math.floor(r() * o.trees.length)], age = time - start2 - r();
        if (!tree || age < 0 || age > 1) continue;
        const base = Math.min(HZ2, o.shore(tree.x) + tree.d), y = base - tree.h * 0.7 + age * age * tree.h * 0.8;
        for (let i = 0; i < 9; i++) s.set(tree.x - 3 + i % 4 * 2 + Math.sin(i * 5) * (1 + age * 2), Math.min(base, y - i % 3 * (1 + age * 2)), LEAF + 3 + i % 2);
      }
    }
  };
  return { draw: (s, t, time) => out.forEach((a) => draw[a](s, t, time)) };
}

// src/scenes/profile/timeline.ts
var CYCLE = 12;
var VISITS = 96;
var passFor = (weather) => ({ clear: 96, fog: 480, cloudy: 288, snow: 192, wind: 96, rain: 96, storm: 96 })[weather];
var loopFor = (weather, light) => passFor(weather) * (weather !== "clear" ? 1 : light === "night" ? 6 : 4);
var CALM = 4;
var FIRST = 0.4;
var SWEEP = 2.5;
var RISE = 0.9;
var SINK = 1.1;
var start = (at) => FIRST + at * SWEEP;
function growth(at, t, end) {
  if (t < start(at)) return 0;
  if (t > end - SINK) return 1 - between(t, end - SINK + at * 0.2, end - 0.3 + at * 0.2);
  const k = clamp((t - start(at)) / RISE), back = 1 - k;
  return 1 - back * back * back * (1 - 1.6 * k);
}
function tile(at, row, t, end) {
  const age = t - start(at) - row * 0.025;
  if (age < 0 || t > end - 0.6 + at * 0.4) return 0;
  return age < 0.16 ? 2 : 1;
}
var counted = (at, t, end) => t >= start(at) && t < end - 0.2;

// src/scenes/profile/profile.ts
var W = 384;
var HZ = 146;
var WEEKS = 52;
var DAY = 864e5;
var LEFT = 12;
var STEP = (W - 2 * LEFT) / (WEEKS - 1);
var TALLEST = 98;
var SNOW_LINE = { winter: 0.5, spring: 0.6, summer: 0.72, autumn: 0.66 };
var SNOWY = 8;
var WATER = 64;
var DEEP = 128;
var GRAPH = 192;
var LIGHTS = {
  night: { x: 142, y: 40 },
  dawn: { x: 64, y: 92, r: 9 },
  day: { x: 142, y: 36, r: 9 },
  dusk: { x: 222, y: 104, r: 11 }
};
function readYear(data) {
  const end = Date.parse(data.today);
  const days = Array.from({ length: WEEKS * 7 }, (_, i) => {
    const date = new Date(end - (WEEKS * 7 - 1 - i) * DAY).toISOString().slice(0, 10);
    return data.days[date] ?? 0;
  });
  const weeks = Array.from({ length: WEEKS }, (_, w) => days.slice(w * 7, w * 7 + 7).reduce((a, b) => a + b, 0));
  return { days, weeks };
}
var moonPhase = (ms) => ((ms - Date.UTC(2e3, 0, 6, 18, 14)) / DAY / 29.530588853 % 1 + 1) % 1;
function makeProfile(data, { season = "winter", light = "night", graph, weather = "clear" } = {}) {
  const H = graph === "bank" ? 252 : graph === "sky" ? 216 : 180;
  const LOOP = loopFor(weather, light), PASS = passFor(weather);
  const { days, weeks } = readYear(data);
  const max = Math.max(1, ...weeks);
  const height = weeks.map((c) => Math.pow(c / max, 0.45) * TALLEST);
  const weekX = (w) => LEFT + w * STEP;
  const n = noise(71), flank = rng(9);
  const spread = height.map(() => [0.85 + flank() * 0.5, 0.85 + flank() * 0.5]);
  const grown = height.map(() => 1);
  const at01 = (w) => w / (WEEKS - 1);
  const peak = (w, x) => {
    const d = x - weekX(w), a = Math.abs(d) / (spread[w][d < 0 ? 0 : 1] * (5 + height[w] * 0.19));
    return grown[w] * height[w] * (0.6 * Math.exp(-a * 1.15) + 0.4 * Math.max(0, 1 - a * 0.62));
  };
  const raw = (x) => {
    let top = 0, dist = 99;
    for (let w = 0; w < WEEKS; w++) {
      top = Math.max(top, peak(w, x));
      if (height[w] > 0) dist = Math.min(dist, Math.abs(x - weekX(w)));
    }
    const rough = (n.fbm1(x / 8) - 0.5) * (3 + top * 0.42) * clamp(dist / 3);
    return HZ - 7 - 5 * n.fbm1(x / 30 + 4) - Math.max(0, top + rough);
  };
  const RIDGE = Array.from({ length: W + 160 }, (_, i) => raw(i - 80));
  let shown = grown.join();
  const raise = (t) => {
    grown.forEach((_, w) => grown[w] = growth(at01(w), t, LOOP));
    if (grown.join() === shown) return;
    shown = grown.join();
    RIDGE.forEach((_, i) => RIDGE[i] = raw(i - 80));
  };
  const ridge = (x) => {
    const i = clamp(x + 80, 0, W + 158), k = Math.floor(i);
    return RIDGE[k] + (RIDGE[k + 1] - RIDGE[k]) * (i - k);
  };
  const snowy = weeks.map((c, w) => ({ c, w })).filter((o) => o.c > 0).sort((a, b) => b.c - a.c).slice(0, SNOWY).map((o) => o.w);
  const snow = (x) => {
    let best = 0;
    for (const w of snowy) {
      const line = HZ - 6 - height[w] * SNOW_LINE[season];
      const reach = clamp(1.6 - Math.abs(x - weekX(w)) / (6 + height[w] * 0.2));
      best = Math.max(best, (line - ridge(x)) * reach);
    }
    return best;
  };
  const r = rng(12);
  let t0 = 0;
  const trees = days.flatMap((c, i) => c === 0 ? [] : [{
    x: clamp(LEFT + (i - 3) / 7 * STEP + (r() - 0.5) * 3, 3, W - 4),
    h: 8 + Math.round(Math.sqrt(c) * 1.6 + r() * 3),
    d: 2 + r() * 11,
    seed: 1e3 + i,
    grown: () => growth(at01(Math.floor(i / 7)), t0, LOOP)
  }]);
  const stars = [];
  const now = Date.parse(data.today) + 18 * 36e5;
  const recent = days.slice(-30).filter((c) => c > 0).length / 30;
  const at = LIGHTS[light];
  const high = light === "night" || light === "day";
  const MOON2 = { x: graph === "sky" && high ? 206 : at.x, y: at.y, r: at.r ?? Math.round(8 + recent * 6) };
  for (let tries = 0; stars.length < data.repos && tries < 2e4; tries++) {
    const x = 6 + r() * (W - 12), y = 5 + r() * 92, gap = tries < 1e4 ? 17 : 5;
    if (graph && (y < 28 && (x < 84 || x > W - 60) || graph === "sky" && y < 50 && x < 176)) continue;
    if (y > Math.min(ridge(x - 5), ridge(x), ridge(x + 5)) - 10 || Math.hypot(x - MOON2.x, y - MOON2.y) < 34 || stars.some((s) => Math.hypot(s.x - x, s.y - y) < gap)) continue;
    stars.push({ x, y, b: stars.length % 5 === 0 ? 1 : 0.7 + r() * 0.28, k: 1 + Math.floor(r() * 3), p: r() * TAU });
  }
  const far = noise(11);
  const land = makeLandscape({
    width: W,
    horizon: HZ,
    custom: {
      main: { ridge, snow },
      near: () => HZ,
      stars,
      pines: [],
      // the shore and its trees belong to the season
      far: (x) => HZ - 13 - 16 * Math.pow(far.fbm1(x / 60), 1.5)
    }
  });
  const PAL = [...lightPalette(light, season), ...palette("#f8c374", light === "night" ? "#b9c2e8" : "#fff4e0", light === "day" ? "#1c3450" : "#03040c"), ...seasonPalette(season, light)];
  PAL.forEach((c, i) => {
    if (i < BLOCK || i >= BLOCK + 3) PAL[i] = weather === "storm" && i === STAR ? [240, 244, 255] : weatherTint(c, weather, light, i >= SKY + 8 && i < SKY + 12);
  });
  while (PAL.length < WATER) PAL.push([0, 0, 0]);
  PAL.slice(0, WATER).forEach((c, i) => PAL[WATER + i] = c.map((v, k) => Math.round(v * 0.72 + { night: [4, 8, 22], dusk: [40, 14, 52], dawn: [50, 60, 104], day: [20, 78, 120] }[light][k] * 0.28)));
  const depth = light === "night" ? 0.62 : light === "day" ? 0.5 : 0.55;
  for (let i = 0; i < 64; i++) PAL[DEEP + i] = PAL[WATER + i].map((v, k) => Math.round(v * depth * 0.8 + [3, 7, 20][k]));
  const behind = graph === "sky" ? PAL[SKY + 2] : PAL[DEEP + GROUND + 1];
  PAL.push(mixRGB(behind, [190, 205, 235], 0.16).map(Math.round), ...palette("#13693a", "#1a9447", "#35bf55", "#6bee7c"));
  PAL.push(...wildlifePalette(light, PAL[WATER + SKY + 5]));
  const wildlife = makeWildlife({ season, light, weather, width: W, horizon: HZ, colors: WILD, water: WATER, loop: 2 * CYCLE });
  const range = (from, to) => Array.from({ length: to - from }, (_, i) => from + i);
  const fog = weather === "fog" ? mixFog(PAL, [...range(DEEP, DEEP + GROUND), ...range(DEEP + GROUND + 6, DEEP + 64)], [...range(0, BLOCK), ...range(GROUND, WATER + BLOCK), ...range(WATER + GROUND, WATER + 64)]) : new Uint8Array();
  if (weather !== "fog") cloudPalette(PAL, weather, WATER, light === "night");
  const mirror = (c) => c >= WILD ? c + INKS_COUNT : c >= CLOUD ? c + CLOUD_SHADES : c + WATER;
  const sky = makeWeather({ weather, season, light, width: W, horizon: HZ, water: WATER, source: MOON2, loop: CYCLE, total: PASS, captions: !!graph, fog });
  const phase = moonPhase(now);
  const ground = makeSeason({ season, width: W, horizon: HZ, light: MOON2, trees, sway: { clear: 0.8, cloudy: 0.9, fog: 0.5, snow: 0.8, rain: 1.3, wind: 2.6, storm: 3 }[weather], loop: CYCLE });
  const passers = makeSkylife({ season, light, weather, width: W, horizon: HZ, source: MOON2, loop: CYCLE, total: VISITS, trees, shore: ground.shore });
  function drawPhase(s) {
    const c = Math.cos(phase * TAU);
    for (let y = -MOON2.r; y <= MOON2.r; y++) {
      const half = Math.sqrt(MOON2.r * MOON2.r - y * y);
      for (let x = -Math.floor(half); x <= half; x++) {
        const lit = phase < 0.5 ? x >= c * half : x <= -c * half;
        if (!lit) s.set(MOON2.x + x, MOON2.y + y, SKY + 5);
      }
    }
  }
  function drawGraph(s, t) {
    const busiest = Math.max(1, ...days);
    const onBank = graph === "bank";
    const size = onBank ? 5 : 2, top = onBank ? 200 : 26;
    days.forEach((c, i) => {
      const w = Math.floor(i / 7);
      const x = onBank ? Math.round(weekX(w)) - 2 : 8 + w * 3, y = top + i % 7 * (onBank ? 7 : 3);
      const level = c === 0 ? 0 : 1 + [0.21, 0.43, 0.64].filter((k) => c > busiest * k).length;
      const state = tile(at01(w), i % 7, t, LOOP);
      const shownLevel = state === 0 || level === 0 ? 0 : state === 2 ? 4 : level;
      for (let dy = 0; dy < size; dy++) for (let dx = 0; dx < size; dx++) s.set(x + dx, y + dy, GRAPH + shownLevel);
    });
  }
  function drawCaptions(s, t) {
    const now2 = weeks.map((c, w) => counted(at01(w), t, LOOP) ? c : 0);
    const text = (str, x, y, c) => {
      drawTiny(s, str, x + 1, y + 1, BLOCK + 2);
      drawTiny(s, str, x, y, c);
    };
    text(`${now2.reduce((a, b) => a + b, 0)} CONTRIBUTIONS`, 8, 8, BLOCK + 1);
    text(`BEST WEEK ${Math.max(...now2)}`, 8, 16, BLOCK);
  }
  const landLayer = makeLayer(W, H, 30), shoreLayer = makeLayer(W, H), lakeLayer = makeLayer(W, H), bankLayer = makeLayer(W, H);
  return {
    id: "profile",
    title: "A year of commits",
    width: W,
    height: H,
    palette: PAL,
    loop: LOOP,
    fps: 25,
    draw(s, clock) {
      const time = (clock % LOOP + LOOP) % LOOP, slow = time % PASS, t = time % CYCLE;
      const still = Math.floor(t * 5) / 5;
      t0 = time;
      raise(time);
      s.clip(0, 0, W, HZ);
      const step = Math.floor(t * 2.5);
      landLayer.stamp(s, `${step} ${shown}`, (l) => {
        l.clip(0, 0, W, HZ);
        land.draw(l, step / 2.5, { light: MOON2, loop: CYCLE, stars: light === "night" || light === "dusk" });
        if (light === "night") drawPhase(l);
        ground.drawSlopes(l);
      });
      sky.drawClouds(s, slow);
      sky.drawBolt(s, slow);
      sky.drawLowClouds(s, slow);
      shoreLayer.stamp(s, 0, (l) => ground.drawShore(l));
      ground.drawTrees(s, t);
      passers.draw(s, t, time % VISITS);
      s.clip();
      land.drawWater(s, still, { water: WATER, light: MOON2, loop: CYCLE, glitter: isOvercast(weather) ? false : "fine", mirror, pace: weather === "wind" || weather === "storm" ? 3 : 1 });
      lakeLayer.stamp(s, 0, (l) => ground.drawLake(l, WATER, graph === "bank" ? 194 : H));
      sky.drawFog(s, slow);
      ground.drawDrift(s, t, CYCLE);
      wildlife.draw(s, time % (2 * CYCLE));
      sky.drawFall(s, t);
      if (graph === "bank") bankLayer.stamp(s, 0, (l) => ground.drawBank(l, 192, DEEP));
      if (graph) {
        drawGraph(s, time);
        drawCaptions(s, time);
      }
      drawSignature(s, W - SIGNATURE_W - 8, graph ? 7 : H - 13, { moon: BLOCK, text: BLOCK + 1, shadow: BLOCK + 2 });
    }
  };
}

// src/scenes/profile/data.ts
var parse = (s) => Object.fromEntries(s.trim().split(/\s+/).map((d) => [d.slice(0, 10), Number(d.slice(11))]));
var snapshot = {
  today: "2026-12-23",
  repos: 27,
  days: parse(`
    2026-02-23:3 2026-04-13:3 2026-04-17:3 2026-04-19:2 2026-04-24:1 2026-05-02:3 2026-05-03:1 2026-05-04:3
    2026-05-07:5 2026-05-08:12 2026-05-09:10 2026-05-10:1 2026-05-11:3 2026-05-13:2 2026-05-14:8 2026-05-16:15
    2026-05-17:20 2026-05-18:40 2026-05-19:2 2026-05-20:13 2026-05-21:7 2026-05-22:8 2026-06-15:3 2026-09-03:3
    2026-09-04:9 2026-09-06:8 2026-09-14:6 2026-09-15:4 2026-10-07:3 2026-10-08:13 2026-10-09:7 2026-10-11:4
    2026-10-22:13 2026-10-27:16 2026-10-29:2 2026-10-30:3 2026-11-02:1 2026-11-03:2 2026-11-04:1 2026-11-05:3
    2026-11-06:11 2026-11-09:6 2026-11-10:14 2026-11-12:10 2026-11-13:19 2026-11-16:6 2026-11-17:3 2026-11-18:1
    2026-11-20:2 2026-11-23:1 2026-11-25:3 2026-11-26:8 2026-11-27:2 2026-11-30:6 2026-12-01:11 2026-12-02:3
    2026-12-03:70 2026-12-04:33 2026-12-05:40 2026-12-06:56 2026-12-07:2 2026-12-08:46 2026-12-09:41 2026-12-10:24
    2026-12-11:35 2026-12-12:19 2026-12-13:12 2026-12-14:3 2026-12-15:8 2026-12-16:5 2026-12-17:3 2026-12-21:2
    2026-12-22:5 2026-12-23:3`)
};

// src/scenes/profile/paris.ts
var PARIS = { latitude: 48.8566, longitude: 2.3522 };
var RAD = TAU / 360;
var DAY2 = 864e5;
function sun(ms, { latitude, longitude } = PARIS) {
  const d = ms / DAY2 - 10957.5;
  const anomaly = (357.529 + 0.98560028 * d) * RAD;
  const ecliptic = (280.459 + 0.98564736 * d + 1.915 * Math.sin(anomaly) + 0.02 * Math.sin(2 * anomaly)) * RAD;
  const tilt = 23.439 * RAD;
  const declination = Math.asin(Math.sin(tilt) * Math.sin(ecliptic));
  const ascension = Math.atan2(Math.cos(tilt) * Math.sin(ecliptic), Math.cos(ecliptic));
  const sidereal = (280.46062 + 360.98564737 * d + longitude) * RAD;
  const hour = Math.atan2(Math.sin(sidereal - ascension), Math.cos(sidereal - ascension));
  const lat = latitude * RAD;
  const height = Math.asin(Math.sin(lat) * Math.sin(declination) + Math.cos(lat) * Math.cos(declination) * Math.cos(hour)) / RAD;
  return { height, morning: hour < 0 };
}
function lightAt(ms) {
  const { height, morning } = sun(ms);
  if (height < -6) return "night";
  if (height > 6) return "day";
  return morning ? "dawn" : "dusk";
}
var parisDate = (ms) => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Paris" }).format(ms);
function seasonAt(ms) {
  const md = parisDate(ms).slice(5);
  return md < "03-20" || md >= "12-21" ? "winter" : md < "06-21" ? "spring" : md < "09-22" ? "summer" : "autumn";
}
function weatherFrom(code, wind) {
  if (code >= 95) return "storm";
  if (code >= 71 && code <= 77 || code === 85 || code === 86) return "snow";
  if (code >= 51) return "rain";
  if (code === 45 || code === 48) return "fog";
  if (wind >= 35) return "wind";
  return code >= 2 ? "cloudy" : "clear";
}

// tools/encode-gif.ts
var import_gifenc = __toESM(require_gifenc(), 1);
function encodeGif(scene, { scale = 3, fps = 25, duration = scene.loop ?? 0, still = 0, then, repeat } = {}) {
  for (const rate of [fps, then?.fps ?? fps]) if (100 % rate !== 0) throw new Error(`${rate} fps is impossible in a GIF. Pick a divisor of 100: 50, 25, 20, 10\u2026`);
  if (scene.palette.length > 255) throw new Error("A GIF holds 256 colours, one of them kept for transparency: 255 at most.");
  const { width: W2, height: H } = scene;
  const screen = new Screen(W2, H);
  const prev = new Uint8Array(W2 * H);
  const CLEAR = scene.palette.length;
  const palette2 = [...scene.palette.map((c) => [...c]), [0, 0, 0]];
  const starts = [];
  const end = Math.round(duration * 100);
  const step = (at) => 100 / (then && at >= then.from * 100 ? then.fps : fps);
  const copyFrom = repeat ? repeat.from * 100 : end, copyTo = repeat ? copyFrom + repeat.every * 100 : end;
  const copies = repeat ? Math.max(0, Math.floor((end - copyFrom) / (copyTo - copyFrom)) - 1) : 0;
  const skip = copies * (copyTo - copyFrom);
  for (let at = 0; at < end || starts.length === 0; at += step(at)) if (at < copyTo || at >= copyTo + skip) starts.push(at);
  let copyStart = 0;
  const frames = Math.round(starts.length + (copies > 0 ? copies * starts.filter((at) => at >= copyFrom && at < copyTo).length : 0));
  const gif = import_gifenc.default.GIFEncoder();
  const patch = (at, value) => {
    const bytes = gif.bytesView();
    bytes[at] = value & 255;
    bytes[at + 1] = value >> 8;
  };
  let delayAt = 0, shownFor = 0;
  for (let f = 0; f < starts.length; f++) {
    const at = starts[f], first = at === copyFrom || at === copyTo + skip;
    if (copies > 0 && at === copyTo + skip) {
      const pass = gif.bytesView().slice(copyStart);
      for (let i = 0; i < copies; i++) gif.stream.writeBytes(pass);
      delayAt += copies * pass.length;
    }
    if (copies > 0 && at === copyFrom) copyStart = gif.bytesView().length;
    screen.clip();
    scene.draw(screen, duration ? at / 100 : still);
    let x0 = W2, x1 = -1, y0 = H, y1 = -1;
    for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W2; x++, i++) if (f === 0 || screen.data[i] !== prev[i]) {
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      y1 = y;
    }
    const delay = step(at);
    if (x1 < 0) {
      if (!first) {
        patch(delayAt, shownFor += delay);
        continue;
      }
      x0 = x1 = y0 = y1 = 0;
    }
    const w = (x1 - x0 + 1) * scale, h = (y1 - y0 + 1) * scale;
    const big = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) {
      const row = (y0 + (y / scale | 0)) * W2 + x0;
      for (let x = 0; x < w; x++) {
        const i = row + (x / scale | 0);
        big[y * w + x] = f > 0 && screen.data[i] === prev[i] ? CLEAR : screen.data[i];
      }
    }
    prev.set(screen.data);
    const begin = gif.bytesView().length;
    gif.writeFrame(big, w, h, { palette: f === 0 ? palette2 : void 0, delay: delay * 10, transparent: true, transparentIndex: CLEAR, dispose: 1 });
    if (f > 0) {
      patch(begin + 9, x0 * scale);
      patch(begin + 11, y0 * scale);
    }
    delayAt = f > 0 ? begin + 4 : firstDelay(gif.bytesView());
    shownFor = delay;
  }
  gif.finish();
  return { bytes: gif.bytes(), frames, width: W2 * scale, height: H * scale };
}
function firstDelay(bytes) {
  for (let i = 13; i < bytes.length; i++) if (bytes[i] === 33 && bytes[i + 1] === 249 && bytes[i + 2] === 4) return i + 4;
  throw new Error("No frame in this GIF.");
}

// tools/profile.ts
var LOGIN = "Lyphmeno";
var args = process.argv.slice(2);
var flag = (name) => args.includes(`--${name}`);
function option(name, allowed) {
  const i = args.indexOf(`--${name}`);
  if (i < 0) return void 0;
  const value = args[i + 1];
  if (!value || allowed && !allowed.includes(value)) throw new Error(`--${name} expects ${allowed?.join(", ") ?? "a value"}.`);
  return value;
}
var QUERY = `query($login: String!) {
  user(login: $login) {
    repositories(ownerAffiliations: OWNER, privacy: PUBLIC) { totalCount }
    contributionsCollection { contributionCalendar { totalContributions weeks { contributionDays { date contributionCount } } } }
  }
}`;
async function readGitHub(today) {
  const token = process.env.GITHUB_TOKEN;
  if (!token) throw new Error("GITHUB_TOKEN is missing. Use --snapshot to draw the saved contributions.");
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { authorization: `bearer ${token}`, "content-type": "application/json", "user-agent": LOGIN },
    body: JSON.stringify({ query: QUERY, variables: { login: LOGIN } }),
    signal: AbortSignal.timeout(2e4)
  });
  if (!res.ok) throw new Error(`GitHub answered ${res.status}.`);
  const { data, errors } = await res.json();
  if (!data?.user) throw new Error(`GitHub: ${errors?.[0]?.message ?? "no such user"}`);
  const { repositories, contributionsCollection: { contributionCalendar: calendar } } = data.user;
  const days = Object.fromEntries(calendar.weeks.flatMap((w) => w.contributionDays).map((d) => [d.date, d.contributionCount]));
  console.log(`GitHub: ${calendar.totalContributions} contributions, ${repositories.totalCount} public repositories`);
  return { today, repos: repositories.totalCount, days };
}
async function readWeather() {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${PARIS.latitude}&longitude=${PARIS.longitude}&current=weather_code,wind_speed_10m`;
    const res = await fetch(url, { signal: AbortSignal.timeout(15e3) });
    if (!res.ok) throw new Error(`status ${res.status}`);
    const { current } = await res.json();
    const weather = weatherFrom(current.weather_code, current.wind_speed_10m);
    console.log(`Open-Meteo: code ${current.weather_code}, wind ${current.wind_speed_10m} km/h \u2192 ${weather}`);
    return weather;
  } catch (e) {
    console.warn(`Open-Meteo did not answer (${e.message}): clear sky.`);
    return "clear";
  }
}
async function main() {
  const now = option("at") ? Date.parse(option("at")) : Date.now();
  if (Number.isNaN(now)) throw new Error("--at expects a date, such as 2026-06-21T20:00:00Z.");
  const season = option("season", ["winter", "spring", "summer", "autumn"]) ?? seasonAt(now);
  const light = option("light", ["night", "dawn", "day", "dusk"]) ?? lightAt(now);
  const forced = option("weather", ["clear", "cloudy", "rain", "snow", "fog", "wind", "storm"]);
  const out = option("out") ?? "exports/profile.gif";
  const data = flag("snapshot") ? snapshot : await readGitHub(parisDate(now));
  const weather = forced ?? await readWeather();
  const gif = encodeGif(makeProfile(data, { season, light, weather, graph: "bank" }), { scale: 2, fps: 25, repeat: { from: 2 * CALM, every: passFor(weather) } });
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, gif.bytes);
  console.log(`${out}: ${season}, ${light}, ${weather}, ${(gif.bytes.length / 1e6).toFixed(1)} MB`);
}
main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
