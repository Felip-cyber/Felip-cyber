/**
 * Aliado Soft — Self-Contained QR Code Generator (ISO/IEC 18004, Byte Mode, EC Level H)
 * Zero external dependencies, CSP-safe ('self'), supports SVG & Canvas PNG export.
 */
(function (root) {
  'use strict';

  // GF(256) exp and log tables (primitive polynomial 0x11d)
  var EXP = new Array(256);
  var LOG = new Array(256);
  (function initGF() {
    var x = 1;
    for (var i = 0; i < 255; i++) {
      EXP[i] = x;
      LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    EXP[255] = EXP[0];
  })();

  function gfMul(a, b) {
    if (a === 0 || b === 0) return 0;
    return EXP[(LOG[a] + LOG[b]) % 255];
  }

  function rsGeneratorPoly(ecLen) {
    var poly = [1];
    for (var i = 0; i < ecLen; i++) {
      var next = new Array(poly.length + 1).fill(0);
      var factor = EXP[i];
      for (var j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], factor);
      }
      poly = next;
    }
    return poly;
  }

  function rsComputeEC(data, ecLen) {
    var gen = rsGeneratorPoly(ecLen);
    var res = data.slice();
    for (var i = 0; i < ecLen; i++) res.push(0);
    for (var k = 0; k < data.length; k++) {
      var coef = res[k];
      if (coef !== 0) {
        for (var j = 0; j < gen.length; j++) {
          res[k + j] ^= gfMul(gen[j], coef);
        }
      }
    }
    return res.slice(data.length);
  }

  // Version specs for EC Level H (Versions 1..10, sufficient for URLs up to 119 bytes)
  // [totalCodewords, ecCodewordsPerBlock, group1Blocks, group1DataCW, group2Blocks, group2DataCW, alignmentCenters]
  var VERSION_SPECS_H = {
    1:  [26,  17, 1, 9,  0, 0,  []],
    2:  [44,  28, 1, 16, 0, 0,  [6, 18]],
    3:  [70,  22, 2, 13, 0, 0,  [6, 22]],
    4:  [100, 16, 4, 9,  0, 0,  [6, 26]],
    5:  [134, 22, 2, 11, 2, 12, [6, 30]],
    6:  [172, 28, 4, 15, 0, 0,  [6, 34]],
    7:  [196, 26, 4, 13, 1, 14, [6, 22, 38]],
    8:  [242, 26, 4, 14, 2, 15, [6, 24, 42]],
    9:  [292, 24, 4, 12, 4, 13, [6, 26, 46]],
    10: [346, 28, 6, 15, 2, 16, [6, 28, 50]]
  };

  // Precomputed 15-bit BCH format strings (masked with 0x5412) for EC=H (0b10) & mask 0..7
  var FORMAT_INFO_H = [
    0x1689, 0x13be, 0x1ce7, 0x19d0,
    0x0762, 0x0255, 0x0d0c, 0x083b
  ];

  // Version info 18-bit BCH for versions 7..10
  var VERSION_INFO = {
    7: 0x07c94,
    8: 0x085bc,
    9: 0x09a99,
    10: 0x0a4d3
  };

  function utf8Bytes(str) {
    var bytes = [];
    for (var i = 0; i < str.length; i++) {
      var code = str.charCodeAt(i);
      if (code < 0x80) {
        bytes.push(code);
      } else if (code < 0x800) {
        bytes.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f));
      } else if (code >= 0xd800 && code <= 0xdbff && i + 1 < str.length) {
        var next = str.charCodeAt(++i);
        var cp = 0x10000 + (((code & 0x3ff) << 10) | (next & 0x3ff));
        bytes.push(
          0xf0 | (cp >> 18),
          0x80 | ((cp >> 12) & 0x3f),
          0x80 | ((cp >> 6) & 0x3f),
          0x80 | (cp & 0x3f)
        );
      } else {
        bytes.push(0xe0 | (code >> 12), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f));
      }
    }
    return bytes;
  }

  function selectVersion(byteLen) {
    for (var v = 1; v <= 10; v++) {
      var spec = VERSION_SPECS_H[v];
      var dataCap = spec[2] * spec[3] + spec[4] * spec[5];
      var headerBits = 4 + (v <= 9 ? 8 : 16);
      if (headerBits + byteLen * 8 <= dataCap * 8) return v;
    }
    throw new Error('QR payload too long (max 119 bytes at EC Level H)');
  }

  function encodeData(bytes, version) {
    var spec = VERSION_SPECS_H[version];
    var dataCap = spec[2] * spec[3] + spec[4] * spec[5];
    var bits = [];

    function pushBits(val, len) {
      for (var i = len - 1; i >= 0; i--) {
        bits.push((val >> i) & 1);
      }
    }

    // Mode indicator: Byte = 0100 (4 bits)
    pushBits(0x4, 4);
    // Character count indicator
    pushBits(bytes.length, version <= 9 ? 8 : 16);
    // Data bytes
    for (var i = 0; i < bytes.length; i++) pushBits(bytes[i], 8);
    // Terminator (up to 4 zeros)
    var maxBits = dataCap * 8;
    for (var t = 0; t < 4 && bits.length < maxBits; t++) bits.push(0);
    // Pad to byte boundary
    while (bits.length % 8 !== 0) bits.push(0);
    // Pad bytes 0xEC, 0x11
    var padToggle = true;
    while (bits.length < maxBits) {
      pushBits(padToggle ? 0xec : 0x11, 8);
      padToggle = !padToggle;
    }

    var codewords = [];
    for (var b = 0; b < bits.length; b += 8) {
      var cw = 0;
      for (var j = 0; j < 8; j++) cw = (cw << 1) | bits[b + j];
      codewords.push(cw);
    }

    // Split into blocks & compute EC
    var ecPerBlock = spec[1];
    var g1Count = spec[2], g1Size = spec[3];
    var g2Count = spec[4], g2Size = spec[5];
    var dataBlocks = [];
    var ecBlocks = [];
    var offset = 0;

    for (var b1 = 0; b1 < g1Count; b1++) {
      var blk1 = codewords.slice(offset, offset + g1Size);
      offset += g1Size;
      dataBlocks.push(blk1);
      ecBlocks.push(rsComputeEC(blk1, ecPerBlock));
    }
    for (var b2 = 0; b2 < g2Count; b2++) {
      var blk2 = codewords.slice(offset, offset + g2Size);
      offset += g2Size;
      dataBlocks.push(blk2);
      ecBlocks.push(rsComputeEC(blk2, ecPerBlock));
    }

    // Interleave data codewords, then EC codewords
    var finalBytes = [];
    var maxDataLen = Math.max(g1Size, g2Size);
    for (var c = 0; c < maxDataLen; c++) {
      for (var bi = 0; bi < dataBlocks.length; bi++) {
        if (c < dataBlocks[bi].length) finalBytes.push(dataBlocks[bi][c]);
      }
    }
    for (var e = 0; e < ecPerBlock; e++) {
      for (var ei = 0; ei < ecBlocks.length; ei++) {
        finalBytes.push(ecBlocks[ei][e]);
      }
    }
    return finalBytes;
  }

  function createMatrix(size) {
    var m = new Array(size);
    var res = new Array(size);
    for (var r = 0; r < size; r++) {
      m[r] = new Array(size).fill(0);
      res[r] = new Array(size).fill(false);
    }
    return { modules: m, reserved: res, size: size };
  }

  function placeFinder(grid, row, col) {
    for (var r = -1; r <= 7; r++) {
      for (var c = -1; c <= 7; c++) {
        var rr = row + r;
        var cc = col + c;
        if (rr < 0 || rr >= grid.size || cc < 0 || cc >= grid.size) continue;
        var isDark =
          (r >= 0 && r <= 6 && (c === 0 || c === 6)) ||
          (c >= 0 && c <= 6 && (r === 0 || r === 6)) ||
          (r >= 2 && r <= 4 && c >= 2 && c <= 4);
        grid.modules[rr][cc] = isDark ? 1 : 0;
        grid.reserved[rr][cc] = true;
      }
    }
  }

  function placeAlignment(grid, row, col) {
    for (var r = -2; r <= 2; r++) {
      for (var c = -2; c <= 2; c++) {
        var isDark = Math.abs(r) === 2 || Math.abs(c) === 2 || (r === 0 && c === 0);
        grid.modules[row + r][col + c] = isDark ? 1 : 0;
        grid.reserved[row + r][col + c] = true;
      }
    }
  }

  function placeFunctionPatterns(grid, version) {
    var size = grid.size;
    placeFinder(grid, 0, 0);
    placeFinder(grid, 0, size - 7);
    placeFinder(grid, size - 7, 0);

    // Timing patterns
    for (var i = 8; i < size - 8; i++) {
      var dark = i % 2 === 0 ? 1 : 0;
      grid.modules[6][i] = dark;
      grid.reserved[6][i] = true;
      grid.modules[i][6] = dark;
      grid.reserved[i][6] = true;
    }

    // Dark module
    grid.modules[size - 8][8] = 1;
    grid.reserved[size - 8][8] = true;

    // Alignment patterns (skip only the 3 finder corners; overlap timing patterns)
    var centers = VERSION_SPECS_H[version][6];
    for (var r = 0; r < centers.length; r++) {
      for (var c = 0; c < centers.length; c++) {
        if ((r === 0 && c === 0) ||
            (r === 0 && c === centers.length - 1) ||
            (r === centers.length - 1 && c === 0)) {
          continue;
        }
        placeAlignment(grid, centers[r], centers[c]);
      }
    }

    // Reserve format info areas
    for (var f = 0; f <= 8; f++) {
      if (f !== 6) {
        grid.reserved[8][f] = true;
        grid.reserved[f][8] = true;
      }
      if (f < 8) {
        grid.reserved[8][size - 1 - f] = true;
        grid.reserved[size - 1 - f][8] = true;
      }
    }

    // Version info for >= 7
    if (version >= 7) {
      var vInfo = VERSION_INFO[version];
      for (var v = 0; v < 18; v++) {
        var bit = (vInfo >> v) & 1;
        var vr = Math.floor(v / 3);
        var vc = size - 11 + (v % 3);
        grid.modules[vr][vc] = bit;
        grid.reserved[vr][vc] = true;
        grid.modules[vc][vr] = bit;
        grid.reserved[vc][vr] = true;
      }
    }
  }

  function placeDataBits(grid, finalBytes) {
    var size = grid.size;
    var bitIndex = 0;
    var totalBits = finalBytes.length * 8;
    var up = true;

    for (var col = size - 1; col >= 1; col -= 2) {
      if (col === 6) col--;
      for (var step = 0; step < size; step++) {
        var row = up ? size - 1 - step : step;
        for (var dx = 0; dx < 2; dx++) {
          var c = col - dx;
          if (!grid.reserved[row][c]) {
            var bit = 0;
            if (bitIndex < totalBits) {
              bit = (finalBytes[bitIndex >> 3] >> (7 - (bitIndex & 7))) & 1;
              bitIndex++;
            }
            grid.modules[row][c] = bit;
          }
        }
      }
      up = !up;
    }
  }

  function maskFn(maskId, r, c) {
    switch (maskId) {
      case 0: return (r + c) % 2 === 0;
      case 1: return r % 2 === 0;
      case 2: return c % 3 === 0;
      case 3: return (r + c) % 3 === 0;
      case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
      case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
      case 6: return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
      case 7: return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
      default: return false;
    }
  }

  function applyMaskAndFormat(grid, maskId) {
    var size = grid.size;
    var masked = createMatrix(size);
    for (var r = 0; r < size; r++) {
      for (var c = 0; c < size; c++) {
        var val = grid.modules[r][c];
        if (!grid.reserved[r][c] && maskFn(maskId, r, c)) {
          val ^= 1;
        }
        masked.modules[r][c] = val;
      }
    }

    var fmt = FORMAT_INFO_H[maskId];
    for (var i = 0; i < 15; i++) {
      // i = 0 is LSB, i = 14 is MSB
      var bit = (fmt >> i) & 1;

      // Vertical strip: (0..5, 7, 8) on top-left gets bits 0..6, bottom-left (size-7..size-1) gets bits 8..14
      if (i < 6) {
        masked.modules[i][8] = bit;
      } else if (i === 6) {
        masked.modules[7][8] = bit;
      } else if (i === 7) {
        masked.modules[8][8] = bit;
      } else {
        masked.modules[size - 15 + i][8] = bit;
      }

      // Horizontal strip: top-right (size-1..size-8) gets bits 0..7, top-left (8, 7, 5..0) gets bits 7..14
      if (i < 8) {
        masked.modules[8][size - 1 - i] = bit;
      } else if (i === 8) {
        masked.modules[8][7] = bit;
      } else {
        masked.modules[8][14 - i] = bit;
      }
    }
    return masked.modules;
  }

  function penaltyScore(modules) {
    var size = modules.length;
    var score = 0;
    var r, c, run, prev, darkCount = 0;

    // Rule 1: 5+ consecutive same color
    for (r = 0; r < size; r++) {
      run = 1;
      prev = modules[r][0];
      for (c = 1; c < size; c++) {
        if (modules[r][c] === prev) {
          run++;
        } else {
          if (run >= 5) score += 3 + (run - 5);
          run = 1;
          prev = modules[r][c];
        }
      }
      if (run >= 5) score += 3 + (run - 5);
    }
    for (c = 0; c < size; c++) {
      run = 1;
      prev = modules[0][c];
      for (r = 1; r < size; r++) {
        if (modules[r][c] === prev) {
          run++;
        } else {
          if (run >= 5) score += 3 + (run - 5);
          run = 1;
          prev = modules[r][c];
        }
      }
      if (run >= 5) score += 3 + (run - 5);
    }

    // Rule 2: 2x2 blocks
    for (r = 0; r < size - 1; r++) {
      for (c = 0; c < size - 1; c++) {
        var v = modules[r][c];
        if (v === modules[r][c + 1] && v === modules[r + 1][c] && v === modules[r + 1][c + 1]) {
          score += 3;
        }
      }
    }

    // Rule 4: dark ratio
    for (r = 0; r < size; r++) {
      for (c = 0; c < size; c++) {
        if (modules[r][c]) darkCount++;
      }
    }
    var pct = (darkCount * 100) / (size * size);
    score += Math.floor(Math.abs(pct - 50) / 5) * 10;
    return score;
  }

  function generateMatrix(text) {
    var bytes = utf8Bytes(String(text));
    var version = selectVersion(bytes.length);
    var size = version * 4 + 17;
    var finalBytes = encodeData(bytes, version);
    var grid = createMatrix(size);
    placeFunctionPatterns(grid, version);
    placeDataBits(grid, finalBytes);

    var bestMask = 0;
    var bestScore = Infinity;
    var bestModules = null;

    for (var m = 0; m < 8; m++) {
      var candidate = applyMaskAndFormat(grid, m);
      var sc = penaltyScore(candidate);
      if (sc < bestScore) {
        bestScore = sc;
        bestMask = m;
        bestModules = candidate;
      }
    }

    return {
      version: version,
      size: size,
      mask: bestMask,
      modules: bestModules
    };
  }

  function sanitizeColor(val, fallback) {
    var s = String(val || '').trim();
    return /^#[0-9a-fA-F]{3,8}$/.test(s) ? s : fallback;
  }

  function sanitizeAttrText(val, fallback) {
    var s = String(val || fallback || '')
      .replace(/[\r\n"<>]/g, ' ')
      .trim()
      .slice(0, 90)
      .replace(/&/g, '&amp;');
    return s || fallback;
  }

  function toSvg(text, options) {
    var opts = options || {};
    var qr = generateMatrix(text);
    var quiet = opts.quietZone != null ? opts.quietZone : 4;
    var total = qr.size + quiet * 2;
    var fg = sanitizeColor(opts.fg, '#0f172a');
    var accent = sanitizeColor(opts.accent, '#ff5500');
    var bg = sanitizeColor(opts.bg, '#ffffff');
    var ariaLabel = sanitizeAttrText(opts.ariaLabel, 'Código QR de Aliado Soft');

    var paths = [];
    for (var r = 0; r < qr.size; r++) {
      for (var c = 0; c < qr.size; c++) {
        if (!qr.modules[r][c]) continue;
        // Skip center badge area (safe with EC Level H) if requested
        if (opts.centerBadge) {
          var half = qr.size / 2;
          var badgeR = qr.size * 0.14;
          if (Math.abs(r + 0.5 - half) < badgeR && Math.abs(c + 0.5 - half) < badgeR) {
            continue;
          }
        }
        paths.push('M' + (c + quiet) + ',' + (r + quiet) + 'h1v1h-1z');
      }
    }

    var badgeSvg = '';
    if (opts.centerBadge) {
      var cx = total / 2;
      var bw = qr.size * 0.24;
      var bx = cx - bw / 2;
      badgeSvg =
        '<rect x="' + bx.toFixed(2) + '" y="' + bx.toFixed(2) + '" width="' + bw.toFixed(2) + '" height="' + bw.toFixed(2) + '" rx="' + (bw * 0.22).toFixed(2) + '" fill="' + accent + '"/>' +
        '<path d="M' + (cx - bw * 0.24).toFixed(2) + ' ' + (cx + bw * 0.18).toFixed(2) +
        ' L' + cx.toFixed(2) + ' ' + (cx - bw * 0.22).toFixed(2) +
        ' L' + (cx + bw * 0.24).toFixed(2) + ' ' + (cx + bw * 0.18).toFixed(2) +
        '" stroke="#ffffff" stroke-width="' + (bw * 0.12).toFixed(2) + '" stroke-linecap="round" stroke-linejoin="round" fill="none"/>' +
        '<circle cx="' + cx.toFixed(2) + '" cy="' + (cx + bw * 0.08).toFixed(2) + '" r="' + (bw * 0.07).toFixed(2) + '" fill="#ffffff"/>';
    }

    return (
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + total + ' ' + total + '" role="img" aria-label="' + ariaLabel + '">' +
      '<rect width="' + total + '" height="' + total + '" fill="' + bg + '" rx="2"/>' +
      '<path d="' + paths.join('') + '" fill="' + fg + '"/>' +
      badgeSvg +
      '</svg>'
    );
  }

  root.AliadoQR = {
    generateMatrix: generateMatrix,
    toSvg: toSvg
  };
})(typeof window !== 'undefined' ? window : globalThis);
