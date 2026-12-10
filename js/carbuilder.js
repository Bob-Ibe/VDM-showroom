/* Buena Vida Experience: 3D-auto's opgebouwd in code (three.js) */
(function () {
  'use strict';
  var T = THREE;
  var DEG = Math.PI / 180;
  function sm(a, b, x) { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function curve(pts) {
    var n = pts.length, m = [];
    for (var i = 0; i < n; i++) {
      var a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
      m.push((b[1] - a[1]) / ((b[0] - a[0]) || 1));
    }
    return function (u) {
      if (u <= pts[0][0]) return pts[0][1];
      if (u >= pts[n - 1][0]) return pts[n - 1][1];
      var i = 0; while (u > pts[i + 1][0]) i++;
      var h = pts[i + 1][0] - pts[i][0], t = (u - pts[i][0]) / h, t2 = t * t, t3 = t2 * t;
      return (2 * t3 - 3 * t2 + 1) * pts[i][1] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * pts[i + 1][1] + (t3 - t2) * h * m[i + 1];
    };
  }
  function range(a, b, n) { var r = []; for (var i = 0; i <= n; i++) r.push(a + (b - a) * i / n); return r; }

  /* ---------- carrosserievormen ---------- */
  var SHAPES = {
    mid: {
      top: [[0, .45], [.05, .55], [.18, .67], [.29, .79], [.35, .86], [.55, .88], [.70, .93], [.86, .95], [.96, .90], [1, .82]],
      plan: [[0, .72], [.04, .88], [.13, .97], [.30, .96], [.46, .93], [.62, .98], [.80, 1], [.94, .97], [1, .87]],
      gh: { a: .27, b: .41, c: .55, d: .80, hw: .86, n: 3, m: 3 }, tubLen: 1.42, n: 3.8, m: 7, wr: .345, gc: .115, fb: [.04, .02], seatRise: .13
    },
    gt: {
      top: [[0, .52], [.05, .66], [.15, .79], [.32, .92], [.37, .95], [.6, .96], [.8, 1.0], [.93, 1.02], [1, .90]],
      plan: [[0, .76], [.04, .90], [.13, .98], [.5, .97], [.8, 1], [.94, .97], [1, .88]],
      gh: { a: .31, b: .44, c: .62, d: .85, hw: .86, n: 3.4, m: 3.4 }, tubLen: 1.85, n: 4, m: 7, wr: .355, gc: .13, fb: [.05, .05], seatRise: .16
    },
    p911: {
      top: [[0, .48], [.05, .58], [.15, .69], [.28, .80], [.34, .85], [.6, .86], [.80, .88], [.93, .80], [1, .66]],
      plan: [[0, .74], [.04, .88], [.13, .95], [.35, .93], [.55, .94], [.80, 1], [.94, .97], [1, .86]],
      gh: { a: .29, b: .42, c: .58, d: .91, hw: .85, n: 3, m: 3 }, tubLen: 1.75, n: 3.4, m: 6, wr: .345, gc: .12, fb: [.085, .06], seatRise: .14
    },
    sedan: {
      top: [[0, .53], [.05, .69], [.15, .82], [.30, .93], [.35, .97], [.6, .98], [.85, 1.0], [.96, .96], [1, .84]],
      plan: [[0, .78], [.04, .91], [.12, .98], [.5, .98], [.85, 1], [.95, .97], [1, .88]],
      gh: { a: .29, b: .42, c: .66, d: .94, hw: .87, n: 3.6, m: 3.4 }, tubLen: 2.30, n: 4.2, m: 7, wr: .36, gc: .13, fb: [.04, .04], seatRise: .18
    },
    suv: {
      top: [[0, .70], [.04, .90], [.12, 1.02], [.26, 1.10], [.31, 1.14], [.6, 1.16], [.86, 1.18], [.96, 1.12], [1, .96]],
      plan: [[0, .80], [.04, .92], [.11, .98], [.5, .98], [.88, 1], [.96, .97], [1, .90]],
      gh: { a: .25, b: .37, c: .74, d: .975, hw: .88, n: 4.2, m: 4 }, tubLen: 2.75, n: 5, m: 8, wr: .40, gc: .20, fb: [.04, .04], seatRise: .32
    },
    limo: {
      top: [[0, .86], [.02, 1.07], [.10, 1.12], [.27, 1.13], [.31, 1.15], [.6, 1.15], [.80, 1.14], [.90, 1.08], [1, .94]],
      plan: [[0, .86], [.03, .95], [.1, .98], [.9, .98], [.97, .94], [1, .86]],
      gh: { a: .29, b: .365, c: .70, d: .83, hw: .90, n: 6, m: 5 }, tubLen: 3.0, n: 6, m: 7, wr: .40, gc: .17, fb: [.02, .02], seatRise: .30
    }
  };

  var WHITE = 0xe6e6e3, BLACKINT = 0x161617;
  /* ---------- per auto ---------- */
  var CARS = {
    /* VDM Cars */
    'ferrari-12cilindri': { shape: 'gt', L: 4.73, W: 2.02, H: 1.29, wb: 2.70, fo: .98, paint: 0xecece8, int: 0x8f1418, seats: 2, roof: 0x0c0c0d, gh: { a: .36, b: .48, c: .64, d: .87 }, tubLen: 1.45,
      hl: { u0: .035, u1: .085, t0: 30, t1: 78, shape: 'slit' }, tl: 'bar2', exh: [[-.50, .30], [-.38, .30], [.38, .30], [.50, .30]], splitter: true, cal: 0xb5121b, rim: 0xb9bcc0, plate: 1 },
    'lamborghini-temerario': { shape: 'mid', L: 4.71, W: 1.996, H: 1.20, wb: 2.658, fo: 1.08, paint: 0x2a1f8f, metal: .55, int: BLACKINT, seats: 2,
      top: [[0, .40], [.05, .50], [.18, .62], [.29, .76], [.35, .84], [.55, .86], [.70, .92], [.86, .94], [.96, .90], [1, .84]],
      hl: { u0: .06, u1: .12, t0: 46, t1: 76, shape: 'slit' }, tl: 'bar2', exh: [[0, .58]], exhBig: true, sideIntake: [.57, .67], splitter: true, cal: 0x1a1a1a, rim: 0x8a6a3c, plate: 1 },
    'ferrari-purosangue': { shape: 'suv', L: 4.97, W: 2.03, H: 1.59, wb: 3.02, fo: .96, gc: .17, paint: 0x0c0c0f, metal: .5, int: 0xc8641e, seats: 4,
      top: [[0, .60], [.04, .78], [.12, .90], [.26, .99], [.31, 1.03], [.6, 1.05], [.86, 1.07], [.96, 1.01], [1, .88]],
      gh: { a: .30, b: .42, c: .70, d: .965 }, pillars: [.56], hl: { u0: .03, u1: .075, t0: 40, t1: 76, shape: 'slit' }, tl: 'bar2', exh: [[-.50, .30], [-.38, .30], [.38, .30], [.50, .30]], cal: 0xb5121b, rim: 0x101012, plate: 1 },
    'porsche-911-turbo-s': { shape: 'p911', L: 4.55, W: 1.90, H: 1.30, wb: 2.45, fo: 1.0, paint: 0x6c7068, metal: .6, int: BLACKINT, seats: 2,
      hl: { u0: .05, u1: .13, t0: 50, t1: 80, shape: 'round' }, tl: 'bar1', exh: [[-.50, .30], [-.38, .30], [.38, .30], [.50, .30]], exhShape: 'oval', sideIntake: [.62, .70], cal: 0xf2c100, rim: 0x202124, plate: 1 },
    'aston-martin-vanquish-volante': { shape: 'gt', L: 4.85, W: 1.98, H: 1.29, wb: 2.885, fo: .93, paint: 0x4a4e52, metal: .6, open: true, humps: true, int: 0x4a2620, seats: 2, gh: { a: .36, b: .48, c: .64, d: .87 }, tubLen: 1.45,
      hl: { u0: .04, u1: .10, t0: 46, t1: 78, shape: 'wedge' }, front: 'aston', tl: 'bar2', exh: [[-.50, .30], [-.38, .30], [.38, .30], [.50, .30]], exhBig: true, cal: 0x1a1a1a, rim: 0x151517, plate: 1 },
    /* VD Akker */
    'bentley-bentayga-speed': { shape: 'suv', L: 5.14, W: 2.0, H: 1.74, wb: 2.995, fo: .97, paint: 0x4c5054, metal: .55, int: 0x151516, seats: 4,
      gh: { c: .82, d: .985 }, pillars: [.52, .70], front: 'bentley', tl: 'ovalb', exh: [[-.55, .30], [.55, .30]], exhShape: 'oval', cal: 0xf2c100, rim: 0x1b1b1d, chromeTrim: true, plate: 1 },
    'aston-martin-db12-volante': { shape: 'gt', L: 4.725, W: 1.98, H: 1.295, wb: 2.805, fo: .93, paint: 0x1a5236, metal: .6, open: true, humps: true, int: 0xb07a45, seats: 2, gh: { a: .36, b: .48, c: .64, d: .87 }, tubLen: 1.45,
      hl: { u0: .04, u1: .10, t0: 46, t1: 78, shape: 'wedge' }, front: 'aston', tl: 'bar2', exh: [[-.50, .30], [-.38, .30], [.38, .30], [.50, .30]], exhBig: true, cal: 0x1a1a1a, rim: 0x2a2b2e, plate: 1 },
    'porsche-992-gt3-touring': { shape: 'p911', L: 4.57, W: 1.85, H: 1.28, wb: 2.457, fo: 1.0, paint: 0x1c3a2a, metal: .25, int: BLACKINT, seats: 2,
      hl: { u0: .05, u1: .13, t0: 50, t1: 80, shape: 'round' }, tl: 'bar1', exh: [[-.07, .34], [.07, .34]], cal: 0xc21b1b, rim: 0x121214, plate: 1 },
    'ferrari-f12-berlinetta': { shape: 'gt', L: 4.62, W: 1.94, H: 1.27, wb: 2.72, fo: .98, paint: 0x0d0d10, metal: .5, int: BLACKINT, seats: 2, gh: { a: .36, b: .48, c: .64, d: .87 }, tubLen: 1.45,
      hl: { u0: .05, u1: .19, t0: 52, t1: 76, shape: 'wedge' }, tl: 'round1', exh: [[-.50, .30], [-.38, .30], [.38, .30], [.50, .30]], cal: 0xf2c100, rim: 0x9a9da2, plate: 1 },
    'lamborghini-huracan': { shape: 'mid', L: 4.46, W: 1.92, H: 1.165, wb: 2.62, fo: 1.08, paint: 0x1d1e20, metal: .35, int: BLACKINT, seats: 2,
      top: [[0, .40], [.05, .50], [.18, .62], [.29, .76], [.35, .84], [.55, .86], [.70, .92], [.86, .94], [.96, .90], [1, .84]],
      hl: { u0: .06, u1: .12, t0: 46, t1: 76, shape: 'slit' }, tl: 'bar2', exh: [[-.50, .32], [-.38, .32], [.38, .32], [.50, .32]], sideIntake: [.57, .67], splitter: true, cal: 0x1a1a1a, rim: 0x111113, plate: 1 }
  };

  function rbox(w, h, d, r) {
    r = Math.min(r, w / 2 - .001, h / 2 - .001, d / 2 - .001);
    var s = new T.Shape(), x = w / 2 - r, y = h / 2 - r;
    s.moveTo(-x, -y); s.lineTo(x, -y); s.lineTo(x, y); s.lineTo(-x, y); s.lineTo(-x, -y);
    var g = new T.ExtrudeGeometry(s, { depth: d - 2 * r, bevelEnabled: true, bevelThickness: r, bevelSize: r, bevelSegments: 3, curveSegments: 4 });
    g.translate(0, 0, -(d - 2 * r) / 2);
    return g;
  }

  function plateTexture() {
    var c = document.createElement('canvas'); c.width = 448; c.height = 96;
    var x = c.getContext('2d'), t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
    x.fillStyle = '#f5c400'; x.fillRect(0, 0, 448, 96);
    x.fillStyle = '#0a2f86'; x.fillRect(0, 0, 54, 96);
    x.fillStyle = '#f5c400'; x.textAlign = 'center'; x.font = 'bold 26px Arial, sans-serif'; x.fillText('NL', 27, 82);
    x.strokeStyle = '#111'; x.lineWidth = 5; x.strokeRect(2.5, 2.5, 443, 91);
    x.fillStyle = '#111'; x.font = 'bold 58px "Arial Narrow", Arial, sans-serif'; x.fillText((window.SITE && window.SITE.plate) || 'SHOWROOM', 250, 69, 360);
    return t;
  }
  /* de auto verschijnt van neus tot staart: lijnen lopen voor, de lak lost erachter in */
  function patchSolid(mt, uni) {
    mt.onBeforeCompile = function (sh) {
      sh.uniforms.uBV = uni.s; sh.uniforms.uBA = uni.a; sh.uniforms.uBX = uni.x;
      sh.vertexShader = 'varying float vBVx;\nuniform vec4 uBA;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n float bvc = dot((modelMatrix * vec4(transformed, 1.0)).xyz, uBA.xyz); vBVx = mix(bvc, abs(bvc), uBA.w);');
      sh.fragmentShader = 'varying float vBVx;\nuniform vec2 uBV;\nuniform vec3 uBX;\n' + sh.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n float bvd = (uBV.x - vBVx) / uBV.y; bool bvh = bvd < fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) || (uBX.y > 0.0 && (uBV.x - vBVx) > uBX.y); if (bvh && uBX.x < 0.5) discard;').replace('#include <dithering_fragment>', '#include <dithering_fragment>\n if (bvh) gl_FragColor.rgb = mix(vec3(0.006, 0.006, 0.008), gl_FragColor.rgb, uBX.z);');
    };
  }
  function patchLine(mt, uni) {
    mt.onBeforeCompile = function (sh) {
      sh.uniforms.uBL = uni.l; sh.uniforms.uLA = uni.la; sh.uniforms.uLB = uni.lb; sh.uniforms.uLW = uni.lw;
      sh.vertexShader = 'varying vec2 vBL;\nuniform vec4 uLA;\nuniform vec4 uLB;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vec3 bwp = (modelMatrix * vec4(transformed, 1.0)).xyz; float bc1 = dot(bwp, uLA.xyz); float bc2 = dot(bwp, uLB.xyz); vBL = vec2(mix(bc1, abs(bc1), uLA.w), mix(bc2, abs(bc2), uLB.w));');
      sh.fragmentShader = 'varying vec2 vBL;\nuniform vec2 uBL;\nuniform float uLW;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.a *= smoothstep(0.0, 1.0, (uBL.x - vBL.x) / 0.7) * (1.0 - smoothstep(0.0, 1.0, (uBL.y - vBL.y) / uLW));');
    };
  }
  function makeUni() { return { s: { value: new T.Vector2(99, .7) }, l: { value: new T.Vector2(99, 99) }, a: { value: new T.Vector4(1, 0, 0, 0) }, la: { value: new T.Vector4(1, 0, 0, 0) }, lb: { value: new T.Vector4(1, 0, 0, 0) }, lw: { value: 1.2 }, x: { value: new T.Vector3(0, 0, 0) } }; }
  function makeLines(lp, uni) {
    var lgeo = new T.BufferGeometry(); lgeo.setAttribute('position', new T.Float32BufferAttribute(lp, 3));
    var lm = new T.LineBasicMaterial({ color: (window.SITE && window.SITE.lineColor) || 0xffffff, transparent: true, opacity: 1, depthTest: false, depthWrite: false }); patchLine(lm, uni);
    var lines = new T.LineSegments(lgeo, lm); lines.name = 'bvlines'; lines.renderOrder = 12; lines.frustumCulled = false; lines.visible = false; return lines;
  }
  function slatTexture(vertical) {
    var c = document.createElement('canvas'); c.width = 128; c.height = 128;
    var x = c.getContext('2d'); x.fillStyle = '#0a0a0a'; x.fillRect(0, 0, 128, 128);
    if (vertical) { for (var i = 0; i < 128; i += 8) { var g = x.createLinearGradient(i, 0, i + 5, 0); g.addColorStop(0, '#777'); g.addColorStop(.5, '#fff'); g.addColorStop(1, '#666'); x.fillStyle = g; x.fillRect(i, 0, 5, 128); } }
    else { x.strokeStyle = '#8a8a8a'; x.lineWidth = 1.5; for (var k = -128; k < 256; k += 10) { x.beginPath(); x.moveTo(k, 0); x.lineTo(k + 128, 128); x.stroke(); x.beginPath(); x.moveTo(k + 128, 0); x.lineTo(k, 128); x.stroke(); } }
    var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; return t;
  }

  function fasciaTex(side, face, col, shape) {
    var W = 1024, H = 420, c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d');
    x.fillStyle = '#' + ('000000' + col.toString(16)).slice(-6); x.fillRect(0, 0, W, H);
    var pc = document.createElement('canvas'); pc.width = pc.height = 18; var px = pc.getContext('2d');
    px.fillStyle = '#040405'; px.fillRect(0, 0, 18, 18); px.strokeStyle = '#2a2b30'; px.lineWidth = 1.6;
    px.beginPath(); px.moveTo(0, 9); px.lineTo(5, 0); px.lineTo(13, 0); px.lineTo(18, 9); px.lineTo(13, 18); px.lineTo(5, 18); px.closePath(); px.stroke();
    var mesh = x.createPattern(pc, 'repeat');
    function path(pts) { x.beginPath(); pts.forEach(function (p, i) { if (i) x.lineTo(p[0] * W, p[1] * H); else x.moveTo(p[0] * W, p[1] * H); }); x.closePath(); }
    function poly(pts, fill, slats) {
      var y0 = 1, y1 = 0; pts.forEach(function (p) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); });
      path(pts); x.fillStyle = fill || mesh; x.fill();
      if (slats) { x.save(); x.clip(); for (var i = 0; i < W; i += 26) { var g2 = x.createLinearGradient(i, 0, i + 9, 0); g2.addColorStop(0, '#666'); g2.addColorStop(.5, '#f2f2f2'); g2.addColorStop(1, '#555'); x.fillStyle = g2; x.fillRect(i, 0, 9, H); } x.restore(); path(pts); }
      var g = x.createLinearGradient(0, y0 * H, 0, y1 * H); g.addColorStop(0, 'rgba(0,0,0,.9)'); g.addColorStop(.45, 'rgba(0,0,0,.15)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fill();
      x.lineWidth = 6; x.strokeStyle = '#020202'; x.lineJoin = 'round'; x.stroke();
    }
    function sym(pts, fill, slats) { poly(pts, fill, slats); poly(pts.map(function (p) { return [1 - p[0], p[1]]; }), fill, slats); }
    function band(y0, y1, col2) { x.fillStyle = col2 || '#050506'; x.fillRect(0, y0 * H, W, (y1 - y0) * H); }
    if (side === 'front') {
      if (face === 'lambo') { poly([[.37, .50], [.63, .50], [.69, .84], [.31, .84]]); sym([[.03, .36], [.31, .46], [.26, .86], [.08, .86]]); band(.92, 1); }
      else if (face === 'mclaren') { poly([[.21, .60], [.79, .60], [.75, .86], [.25, .86]]); sym([[.04, .32], [.17, .40], [.18, .60], [.07, .55]]); band(.92, 1); }
      else if (face === 'porsche') { poly([[.35, .56], [.65, .56], [.65, .84], [.35, .84]]); sym([[.06, .56], [.31, .56], [.31, .84], [.09, .84]]); band(.93, 1); }
      else if (face === 'audi') { poly([[.31, .20], [.69, .20], [.76, .50], [.68, .86], [.32, .86], [.24, .50]]); sym([[.04, .42], [.19, .44], [.20, .86], [.07, .86]]); band(.94, 1); }
      else if (face === 'amg') { poly([[.31, .22], [.69, .22], [.74, .60], [.26, .60]], '#060607', true); poly([[.30, .68], [.70, .68], [.68, .88], [.32, .88]]); sym([[.04, .54], [.22, .60], [.24, .88], [.07, .88]]); band(.94, 1); }
      else if (face === 'gtr') { poly([[.29, .18], [.71, .18], [.66, .86], [.34, .86]]); sym([[.05, .56], [.24, .56], [.26, .86], [.08, .86]]); band(.92, 1); }
      else if (face === 'urus') { poly([[.22, .28], [.78, .28], [.82, .50], [.74, .56], [.26, .56], [.18, .50]]); poly([[.13, .62], [.87, .62], [.80, .90], [.20, .90]]); band(.94, 1); }
      else if (face === 'maserati') { poly([[.36, .44], [.64, .44], [.70, .62], [.62, .84], [.38, .84], [.30, .62]], '#060607', true); sym([[.05, .50], [.22, .56], [.24, .86], [.08, .86]]); band(.93, 1); }
      else if (face === 'aston') { poly([[.22, .30], [.78, .30], [.72, .86], [.28, .86]], '#060607', true); sym([[.03, .56], [.16, .60], [.18, .86], [.06, .86]]); band(.94, 1); }
      else if (face === 'bentley') { sym([[.06, .70], [.30, .70], [.30, .92], [.09, .92]]); }
      else if (face === 'rr') { band(.80, .86, '#c9ccd0'); }
      else { poly([[.27, .46], [.73, .46], [.69, .84], [.31, .84]]); sym([[.05, .40], [.22, .46], [.25, .84], [.10, .84]]); band(.92, 1); }
    } else {
      if (shape === 'mid') { poly([[.13, .08], [.87, .08], [.80, .48], [.20, .48]]); band(.70, 1); }
      else if (shape === 'p911') { band(.22, .36, '#060607'); poly([[.22, .68], [.78, .68], [.84, 1], [.16, 1]]); }
      else if (shape === 'limo') { band(.64, .69, '#c9ccd0'); }
      else if (shape === 'suv') { band(.76, 1); band(.72, .76, face === 'bentley' ? '#c9ccd0' : '#111'); }
      else { band(.74, 1); }
      if (shape !== 'limo') { x.strokeStyle = '#1c1d20'; x.lineWidth = 5; for (var k = 1; k < 8; k++) { x.beginPath(); x.moveTo(W * (.2 + k * .075), H * (shape === 'p911' ? .74 : .80)); x.lineTo(W * (.2 + k * .075), H); x.stroke(); } }
    }
    var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
  }

  function build(id) {
    var base = CARS[id]; if (!base) return null;
    var sh = SHAPES[base.shape], cfg = {}, k;
    for (k in sh) cfg[k] = sh[k];
    for (k in base) if (k !== 'gh') cfg[k] = base[k];
    var gh = {}; for (k in sh.gh) gh[k] = sh.gh[k]; if (base.gh) for (k in base.gh) gh[k] = base.gh[k];
    var L = cfg.L, W = cfg.W, H = cfg.H, wr = cfg.wr, gc = cfg.gc, n = cfg.n, m = cfg.m;
    var top = curve(cfg.top), plan = curve(cfg.plan);
    var axF = -L / 2 + cfg.fo, axR = axF + cfg.wb, Ra = wr + .05;
    var floorZ = gc + .09, tuck = cfg.tuck == null ? .045 : cfg.tuck, sporty = cfg.shape !== 'limo' && cfg.shape !== 'suv';
    var EA = 1.9, thMap = function (t) { var a = Math.abs(t); return (t < 0 ? -1 : 1) * (1 - Math.pow(1 - a, EA)) * Math.PI / 2; }, thInv = function (deg) { var a = Math.min(1, Math.abs(deg) / 90); return (deg < 0 ? -1 : 1) * (1 - Math.pow(1 - a, 1 / EA)); };
    var tub = { a: gh.a + .05, b: gh.a + .05 + cfg.tubLen / L }, wcF = .70;
    var X = function (u) { return (u - .5) * L; }, U = function (x) { return x / L + .5; };
    var halfW = function (u) { return W / 2 * plan(u); };

    var D2 = T.DoubleSide;
    var M = {
      paint: new T.MeshPhysicalMaterial({ color: cfg.paint, metalness: cfg.metal || .12, roughness: .34, clearcoat: 1, clearcoatRoughness: .05, envMapIntensity: 1.15, side: D2 }),
      black: new T.MeshStandardMaterial({ color: 0x0b0b0c, metalness: .3, roughness: .5, side: D2 }),
      gloss: new T.MeshPhysicalMaterial({ color: 0x08080a, metalness: .4, roughness: .15, clearcoat: 1, side: D2 }),
      under: new T.MeshStandardMaterial({ color: 0x050505, roughness: .95, side: D2 }),
      glass: new T.MeshPhysicalMaterial({ color: 0x0a0d11, metalness: .3, roughness: .04, transparent: true, opacity: .36, envMapIntensity: 1.6, side: D2, depthWrite: false }),
      chrome: new T.MeshStandardMaterial({ color: 0xe8e8ea, metalness: 1, roughness: .12, side: D2 }),
      tyre: new T.MeshStandardMaterial({ color: 0x0a0a0a, roughness: .92 }),
      seam: new T.MeshBasicMaterial({ color: 0x050505, side: T.DoubleSide }),
      rim: new T.MeshStandardMaterial({ color: cfg.rim, metalness: .9, roughness: .3, side: D2 }),
      disc: new T.MeshStandardMaterial({ color: 0x6d6f73, metalness: .9, roughness: .45 }),
      cal: new T.MeshStandardMaterial({ color: cfg.cal, metalness: .2, roughness: .4 }),
      int: new T.MeshStandardMaterial({ color: cfg.int, roughness: .68, metalness: .05, side: D2 }),
      intDark: new T.MeshStandardMaterial({ color: 0x0d0d0e, roughness: .7, side: D2 }),
      head: new T.MeshStandardMaterial({ color: 0xdfe5ec, metalness: .3, roughness: .2, emissive: 0xeaf2ff, emissiveIntensity: 0, side: D2 }),
      tail: new T.MeshStandardMaterial({ color: 0x4a070b, metalness: .3, roughness: .25, emissive: 0xff1522, emissiveIntensity: 0, side: D2 }),
      lens: new T.MeshPhysicalMaterial({ color: 0x0b0c0f, metalness: .5, roughness: .08, clearcoat: 1, side: D2 }),
      rimIn: new T.MeshStandardMaterial({ color: 0x18181a, metalness: .8, roughness: .45, side: D2 }),
      screen: new T.MeshStandardMaterial({ color: 0x06080a, emissive: 0x3fa9ff, emissiveIntensity: 0, roughness: .3 })
    };
    var roofMat = cfg.roof ? new T.MeshPhysicalMaterial({ color: cfg.roof, metalness: .4, roughness: .2, clearcoat: 1, side: D2 }) : M.paint;

    var group = new T.Group();
    function add(geo, mat, parent) { var me = new T.Mesh(geo, mat); (parent || group).add(me); return me; }

    function archZ(x) { var z = 0, d; d = x - axF; if (Math.abs(d) < Ra) z = wr + Math.sqrt(Ra * Ra - d * d); d = x - axR; if (Math.abs(d) < Ra) z = Math.max(z, wr + Math.sqrt(Ra * Ra - d * d)); return z; }
    function bottomZ(x, ay, w) { var a = archZ(x); return a ? lerp(gc, a, sm(w - .37, w - .33, ay)) : gc; }
    function topZ(u, x, ay, w, noTub) {
      var t = top(u), s = ay / w, kk = sm(.3, .95, s);
      var d1 = (x - axF) / .55, d2 = (x - axR) / .6;
      t += (cfg.fb[0] * Math.exp(-d1 * d1) + cfg.fb[1] * Math.exp(-d2 * d2)) * kk;
      var a = archZ(x); if (a) t = Math.max(t, lerp(t, a + .04, kk));
      if (!noTub) {
        var kx = sm(tub.a, tub.a + .006, u) * (1 - sm(tub.b - .006, tub.b, u)), wc = w * wcF;
        t = lerp(t, floorZ, kx * (1 - sm(wc - .03, wc, ay)));
      }
      return t;
    }
    function fil(u) { var e = .022, q; if (u < e) { q = 1 - u / e; return .86 + .14 * Math.sqrt(1 - q * q); } if (u > 1 - e) { q = 1 - (1 - u) / e; return .8 + .2 * Math.sqrt(1 - q * q); } return 1; }
    function surf(u, th, out, mode) { /* mode 1 = bodem, 2 = zonder kuip */
      var x = X(u), w = halfW(u), s = Math.sin(th), c = Math.cos(th);
      var y = w * (s < 0 ? -1 : 1) * Math.pow(Math.abs(s), 2 / n), ay = Math.abs(y);
      var zb = bottomZ(x, ay, w), z = zb, hf = 0;
      if (mode !== 1) { hf = Math.pow(Math.abs(c), 2 / m); z = zb + (topZ(u, x, ay, w, mode === 2) - zb) * hf; }
      y *= 1 - tuck * (1 - sm(gc, gc + .30, z));
      var f = fil(u); if (f < 1) { var zc = (gc + top(u)) / 2 + .03; y *= f; z = zc + (z - zc) * f; }
      return out.set(x, z, y);
    }
    function bodyZAt(u, y) { /* hoogte van de carrosserie op zijpositie y, zonder kuip */
      var x = X(u), w = halfW(u), ay = Math.min(Math.abs(y), w * .999), s = Math.pow(ay / w, n / 2), c = Math.sqrt(1 - s * s);
      var zb = bottomZ(x, ay, w); return zb + (topZ(u, x, ay, w, true) - zb) * Math.pow(c, 2 / m);
    }

    function grid(fn, us, ths, classify) {
      var nt = ths.length, pos = new Float32Array(us.length * nt * 3), v = new T.Vector3(), p = 0, i, j;
      for (i = 0; i < us.length; i++) for (j = 0; j < nt; j++) { fn(us[i], ths[j], v); pos[p++] = v.x; pos[p++] = v.y; pos[p++] = v.z; }
      var i0 = [], i1 = [];
      for (i = 0; i < us.length - 1; i++) for (j = 0; j < nt - 1; j++) {
        var a = i * nt + j, b = a + 1, c = a + nt, d = c + 1;
        if (classify && !classify((us[i] + us[i + 1]) / 2, (ths[j] + ths[j + 1]) / 2)) continue;
        i0.push(a, c, b, b, c, d);
      }
      var geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3));
      geo.setIndex(i0.concat(i1)); geo.addGroup(0, i0.length, 0); if (i1.length) geo.addGroup(i0.length, i1.length, 1);
      geo.computeVertexNormals(); return geo;
    }
    var tmpA = new T.Vector3(), tmpB = new T.Vector3(), tmpC = new T.Vector3(), tmpN = new T.Vector3();
    function patch(fn, u0, u1, t0, t1, nu, nt, off, mask, mat, warp) {
      var us = range(u0, u1, nu), pos = [], idx = [], i, j, e = 1e-3, th, p0 = thInv(t0), p1 = thInv(t1);
      for (i = 0; i <= nu; i++) for (j = 0; j <= nt; j++) {
        th = j / nt; if (warp) th = warp(i / nu, th); th = thMap(p0 + (p1 - p0) * th);
        fn(us[i], th, tmpA); fn(us[i] + e, th, tmpB); fn(us[i], th + e, tmpC);
        tmpN.crossVectors(tmpB.sub(tmpA), tmpC.sub(tmpA)).normalize();
        if (tmpN.y < 0 && Math.abs(tmpN.y) > .2) tmpN.negate(); else if (tmpN.z * tmpA.z < 0 && Math.abs(tmpN.y) <= .2) tmpN.negate();
        pos.push(tmpA.x + tmpN.x * off, tmpA.y + tmpN.y * off, tmpA.z + tmpN.z * off);
      }
      for (i = 0; i < nu; i++) for (j = 0; j < nt; j++) {
        if (mask && !mask((i + .5) / nu, (j + .5) / nt)) continue;
        var a = i * (nt + 1) + j, b = a + 1, c = a + nt + 1, d = c + 1; idx.push(a, c, b, b, c, d);
      }
      var geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
      return add(geo, mat);
    }
    function both(fn, u0, u1, t0, t1, nu, nt, off, mask, mat, warp) { patch(fn, u0, u1, t0, t1, nu, nt, off, mask, mat, warp); patch(fn, u0, u1, -t1, -t0, nu, nt, off, mask ? function (a, b) { return mask(a, 1 - b); } : null, mat, warp ? function (a, b) { return 1 - warp(a, 1 - b); } : null); }

    /* ----- carrosserie ----- */
    var us = range(0, 1, 170), e = .022, i;
    for (i = 1; i < 9; i++) { var q = e * (1 - Math.cos(i / 9 * Math.PI / 2)); us.push(q, 1 - q); }
    [axF - Ra, axF + Ra, axR - Ra, axR + Ra].forEach(function (x) { us.push(U(x) - .0008, U(x) + .0008); });
    us.push(tub.a, tub.a + .006, tub.b - .006, tub.b);
    us = us.filter(function (u) { return u >= 0 && u <= 1; }).sort(function (a, b) { return a - b; });
    var ths = range(-1, 1, 104).map(thMap);
    var inTub = function (u, th) { if (u < tub.a - .001 || u > tub.b + .001) return false; var w = halfW(u); var y = w * Math.pow(Math.abs(Math.sin(th)), 2 / n); return y < w * wcF + .005; };
    var sf0 = function (u, th, v) { surf(u, th, v, 0); };
    add(grid(sf0, us, ths, function (u, th) { return !inTub(u, th); }), M.paint);
    add(grid(sf0, us, ths, inTub), M.int);
    add(grid(function (u, th, v) { surf(u, th, v, 1); }, us, ths), M.under);
    var face = cfg.front || (id.indexOf('lamborghini') === 0 ? 'lambo' : id.indexOf('mclaren') === 0 ? 'mclaren' : id.indexOf('porsche') === 0 ? 'porsche' : 'ferrari');
    [0, 1].forEach(function (u) {
      var pos = [], idx = [], uv = [], v = new T.Vector3(), zc = (gc + top(u)) / 2 + .03, j, yM = 0, z0 = 9, z1 = -9;
      pos.push(X(u), zc, 0);
      for (j = 0; j < ths.length; j++) { surf(u, ths[j], v, 0); pos.push(v.x, v.y, v.z); }
      for (j = ths.length - 1; j >= 0; j--) { surf(u, ths[j], v, 1); pos.push(v.x, v.y, v.z); }
      for (j = 0; j < pos.length; j += 3) { yM = Math.max(yM, Math.abs(pos[j + 2])); z0 = Math.min(z0, pos[j + 1]); z1 = Math.max(z1, pos[j + 1]); }
      for (j = 0; j < pos.length; j += 3) uv.push((pos[j + 2] / yM + 1) / 2, (pos[j + 1] - z0) / (z1 - z0));
      var N = ths.length * 2; for (j = 1; j <= N; j++) idx.push(0, j, j % N + 1);
      var geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
      add(geo, new T.MeshPhysicalMaterial({ map: fasciaTex(u ? 'rear' : 'front', face, cfg.paint, cfg.shape), metalness: cfg.metal || .12, roughness: .36, clearcoat: 1, clearcoatRoughness: .08, envMapIntensity: 1, side: D2 }));
    });

    /* ----- kap, ruiten, dak ----- */
    var hr = H - top((gh.b + gh.c) / 2);
    var gp = curve([[gh.a, 0], [gh.a + (gh.b - gh.a) * .5, hr * .60], [gh.b, hr * .96], [(gh.b + gh.c) / 2, hr], [gh.c, hr * .95], [gh.c + (gh.d - gh.c) * .55, hr * .52], [gh.d, 0]]);
    function gsurf(u, th, out) {
      var x = X(u), w = halfW(u) * gh.hw, s = Math.sin(th), c = Math.cos(th);
      var y = w * (s < 0 ? -1 : 1) * Math.pow(Math.abs(s), 2 / gh.n);
      var z = bodyZAt(u, y) - .012 + (Math.max(0, gp(u)) + .012) * Math.pow(Math.abs(c), 2 / gh.m);
      return out.set(x, z, y);
    }
    var tSide = 52;
    if (cfg.open) {
      var ub = gh.b - .012, tm = 64;
      add(grid(gsurf, range(gh.a, ub, 16), range(-tm * DEG, tm * DEG, 40)), M.glass).renderOrder = 2;
      patch(gsurf, ub - .012, ub, -tm, tm, 2, 40, .004, null, M.gloss);
      both(gsurf, gh.a + .004, ub, tm - 7, tm, 14, 3, .004, null, M.gloss);
      if (cfg.humps) [-1, 1].forEach(function (sd) {
        /* stroomlijnkap begint pas achter de hoofdsteun en raakt de stoel niet */
        var hsz = Math.min(.40, halfW((tub.a + tub.b) / 2) * wcF - .27), hx0 = Math.max(X(tub.a) + .95 + .58, X(tub.b) + .04);
        var ha = Math.max(.22, Math.min(.6, (L / 2 - .4 - hx0) / 2)), hxc = hx0 + ha, hy = bodyZAt(U(hxc), hsz) - .03;
        var hgeo = new T.SphereGeometry(1, 28, 18); var hm = add(hgeo, cfg.blackRoofline ? M.gloss : M.paint);
        hm.scale.set(ha, .14, .22); hm.position.set(hxc, hy, sd * hsz);
      });
    } else {
      add(grid(gsurf, range(gh.a, gh.d, 60), range(-Math.PI / 2, Math.PI / 2, 48)), M.glass).renderOrder = 2;
      patch(gsurf, gh.b - .012, gh.c + .012, -tSide, tSide, 24, 30, .004, null, roofMat);
      both(gsurf, gh.a + .004, gh.b, tSide - 5, tSide + 6, 14, 3, .004, null, cfg.roof ? M.gloss : M.paint);
      both(gsurf, gh.b - .012, gh.c + .012, tSide - 1, tSide + 5, 20, 2, .004, null, cfg.roof ? M.gloss : M.paint);
      if (!cfg.noCp) both(gsurf, gh.c, gh.d - .002, 40, 90, 16, 10, .004, null, M.paint);
      (cfg.pillars || []).forEach(function (pu) { both(gsurf, pu - .007, pu + .007, tSide, 90, 2, 8, .005, null, M.gloss); });
      if (cfg.stripes) { patch(gsurf, gh.b - .012, gh.c + .012, 3, 11, 20, 3, .006, null, M.black); patch(gsurf, gh.b - .012, gh.c + .012, 14, 19, 20, 3, .006, null, M.black); }
    }
    var bs = function (u, th, v) { return surf(u, th, v, 2); };
    var Hd = function (h) { return Math.acos(Math.pow(h, m / 2)) / DEG; }; /* hoek bij een hoogte op de flank (0 = dorpel, 1 = bovenkant) */
    if (cfg.stripes) { patch(bs, .025, gh.a, 2, 7, 26, 3, .004, null, M.black); patch(bs, .025, gh.a, 9.5, 12.5, 26, 3, .004, null, M.black); }

    /* ----- lampen op de carrosserie ----- */
    if (cfg.hl) {
      var hl = cfg.hl, mk = null, wp = null, drl, proj;
      if (hl.shape === 'round') { mk = function (a, b) { var dx = a - .5, dy = b - .5; return dx * dx + dy * dy < .25; }; drl = function (a, b) { var dx = a - .5, dy = b - .5, r = dx * dx + dy * dy; return (r > .13 && r < .18) || r < .02; }; }
      else if (hl.shape === 'wedge') { wp = function (a, b) { return .5 + (b - .5) * (1 - a * .8); }; drl = function (a, b) { return a > .06 && a < .86 && b > .12 && b < .30; }; proj = function (a, b) { var dx = (a - .26) * 1.6, dy = b - .66; return dx * dx + dy * dy < .022; }; }
      else if (hl.shape === 'eye') { mk = function (a, b) { var dx = (a - .5) * 2, dy = (b - .5) * 2; return dx * dx + dy * dy * (1 + a) < 1; }; drl = function (a, b) { var dx = (a - .5) * 2, dy = (b - .5) * 2, r = dx * dx + dy * dy * (1 + a); return r > .5 && r < .82 && b < .6; }; proj = function (a, b) { var dx = (a - .45) * 1.4, dy = b - .55; return dx * dx + dy * dy < .016; }; }
      else { drl = function (a, b) { return a > .08 && a < .92 && b > .36 && b < .64; }; }
      var hr2 = hl.shape === 'round' || hl.shape === 'eye' ? 84 : 36;
      both(bs, hl.u0, hl.u1, hl.t0, hl.t1, hr2, hr2, .004, mk, M.lens, wp);
      both(bs, hl.u0, hl.u1, hl.t0, hl.t1, hr2, hr2, .0075, drl, M.head, wp);
      if (proj) both(bs, hl.u0, hl.u1, hl.t0, hl.t1, hr2, hr2, .0075, proj, M.head, wp);
    }
    if (cfg.clad !== false && (sporty || cfg.front === 'urus')) both(bs, U(axF + Ra) + .002, U(axR - Ra) - .002, Hd(.17), 89.99, 30, 6, .0035, null, M.black);
    if (cfg.sideIntake) both(bs, cfg.sideIntake[0], cfg.sideIntake[1], Hd(.66), Hd(.34), 24, 8, .004, null, M.black, function (a, b) { var lo = (1 - a) * .6; return lo + (1 - lo) * b; });
    if (cfg.sideBlade) both(bs, .575, .625, 30, 88, 4, 16, .006, null, M.gloss);
    if (cfg.blackRoofline) both(bs, tub.b - .01, .93, 20, 46, 20, 6, .004, null, M.gloss);
    if (cfg.redLine) both(bs, U(axF + Ra + .03), U(axR - Ra - .03), Hd(.2), Hd(.165), 20, 1, .005, null, new T.MeshStandardMaterial({ color: 0xc81422, roughness: .4, side: D2 }));
    if (cfg.chromeTrim) both(bs, U(axF + Ra + .05), U(axR - Ra - .05), Hd(.23), Hd(.2), 20, 1, .005, null, M.chrome);

    /* ----- naden: deuren en motorkap ----- */
    var dl0 = tub.a + .012, dl1 = Math.min(tub.b - .02, dl0 + (cfg.seats > 2 && cfg.shape !== 'gt' && cfg.shape !== 'p911' ? 1.0 : 1.15) / L), lineM = M.seam;
    [dl0, dl1].forEach(function (du) { both(bs, du - .0012, du + .0012, 50, Hd(.12), 1, 22, .003, null, lineM); });
    if (cfg.seats > 2 && cfg.shape !== 'gt' && cfg.shape !== 'p911') { var dl2 = Math.min(tub.b - .03, dl1 + .95 / L); both(bs, dl2 - .0012, dl2 + .0012, 50, Hd(.12), 1, 22, .003, null, lineM); }
    patch(bs, gh.a - .022, gh.a - .019, -42, 42, 1, 30, .003, null, lineM);
    both(bs, .05, gh.a - .02, 41.5, 42.6, 24, 1, .003, null, lineM);

    /* ----- interieur ----- */
    var inter = new T.Group(); group.add(inter);
    var wAt = halfW((tub.a + tub.b) / 2) * wcF, tx0 = X(tub.a), dashTop = top(tub.a) - .07, seatY = floorZ + cfg.seatRise;
    var dash = add(rbox(.40, dashTop - floorZ, wAt * 2 - .04, .06), M.intDark, inter); dash.position.set(tx0 + .21, (dashTop + floorZ) / 2, 0);
    var hood = add(rbox(.2, .09, .34, .04), M.intDark, inter); hood.position.set(tx0 + .26, dashTop + .03, .37);
    var scr = add(new T.BoxGeometry(.012, .13, .30), M.screen, inter); scr.position.set(tx0 + .415, dashTop - .09, 0); scr.rotation.z = -.25;
    var clus = add(new T.BoxGeometry(.012, .07, .24), M.screen, inter); clus.position.set(tx0 + .345, dashTop + .02, .37);
    var sw = new T.Group(); inter.add(sw);
    add(new T.TorusGeometry(.172, .019, 10, 32), M.intDark, sw);
    add(new T.BoxGeometry(.30, .035, .02), M.intDark, sw); var sp2 = add(new T.BoxGeometry(.035, .16, .02), M.intDark, sw); sp2.position.y = -.08;
    add(new T.CylinderGeometry(.045, .045, .03, 16), M.chrome, sw).rotation.x = Math.PI / 2;
    sw.rotation.order = 'YZX'; sw.rotation.y = Math.PI / 2; sw.rotation.x = -.38; sw.position.set(tx0 + .52, dashTop - .06, .37);
    var con = add(rbox(Math.min(1.0, cfg.tubLen - .5), .2, .2, .04), M.intDark, inter); con.position.set(tx0 + .42 + Math.min(1.0, cfg.tubLen - .5) / 2, floorZ + .13, 0);
    function seat(x, z, narrow) {
      var s = new T.Group(), sw2 = narrow ? .44 : .50;
      var cu = add(rbox(.52, .14, sw2, .05), M.int, s); cu.position.set(0, seatY, 0);
      var bk = add(rbox(.14, .62, sw2 - .02, .055), M.int, s); bk.position.set(.30, seatY + .34, 0); bk.rotation.z = -.24;
      var bl = add(rbox(.2, .5, .07, .03), M.int, s); bl.position.set(.26, seatY + .30, sw2 / 2); bl.rotation.z = -.24;
      var br = bl.clone(); br.position.z = -sw2 / 2; s.add(br);
      var hd = add(rbox(.10, .20, .25, .045), M.int, s); hd.position.set(.385, seatY + .72, 0); hd.rotation.z = -.18;
      if (!cfg.open) { /* stoel past altijd onder het dak */
        var hu = U(x + .42), roofY = top(hu) + Math.max(0, gp(hu)) * .82 - .06, headY = seatY + .84;
        if (headY > roofY) s.scale.y = Math.max(.5, roofY / headY);
      }
      s.position.set(x, 0, z); inter.add(s);
    }
    var sx = tx0 + .95, sz = Math.min(.40, wAt - .27);
    seat(sx, sz); seat(sx, -sz);
    if (cfg.seats > 2) { var rx = Math.min(sx + .92, X(tub.b) - .42); seat(rx, sz, true); seat(rx, -sz, true); }

    /* ----- wielen ----- */
    var tw = sporty ? .30 : .29, rr = wr * (cfg.shape === 'limo' ? .64 : sporty ? .79 : .76);
    function wheel() {
      var g = new T.Group(), sh = .028, pts = [[rr - .01, -tw / 2], [wr - sh, -tw / 2], [wr, -tw / 2 + sh], [wr, tw / 2 - sh], [wr - sh, tw / 2], [rr + .006, tw / 2 - .004], [rr - .01, tw / 2 - .03]].map(function (p) { return new T.Vector2(p[0], p[1]); });
      var ty = add(new T.LatheGeometry(pts, 48), M.tyre, g); ty.rotation.x = Math.PI / 2;
      var ba = add(new T.CylinderGeometry(rr, rr, tw * .92, 40, 1, true), M.rimIn, g); ba.rotation.x = Math.PI / 2;
      var back = add(new T.CircleGeometry(rr, 32), M.under, g); back.position.z = -tw * .3;
      add(new T.TorusGeometry(rr - .012, .017, 10, 48), M.rim, g).position.z = tw / 2 - .02;
      var zf = tw / 2 - .035, hz = zf - (cfg.discRim ? 0 : .055);
      if (cfg.discRim) { var dsc = add(new T.CylinderGeometry(rr * .96, rr * .96, .03, 40), M.rim, g); dsc.rotation.x = Math.PI / 2; dsc.position.z = zf; }
      else {
        var ns = cfg.spk || 5, r0 = .045, r1 = rr - .012, len = Math.hypot(r1 - r0, zf - hz), tilt = -Math.atan2(zf - hz, r1 - r0);
        for (var s2 = 0; s2 < ns * 2; s2++) {
          var hold = new T.Group(); hold.rotation.z = Math.floor(s2 / 2) / ns * Math.PI * 2 + (s2 % 2 ? .13 : -.13); g.add(hold);
          var spk = add(new T.BoxGeometry(len, .026, .032), M.rim, hold); spk.position.set((r0 + r1) / 2, 0, (zf + hz) / 2); spk.rotation.y = tilt;
        }
        var bd = add(new T.CylinderGeometry(rr * .84, rr * .84, .028, 40), M.disc, g); bd.rotation.x = Math.PI / 2; bd.position.z = hz - .045;
        var cl = add(rbox(.12, rr * .78, .075, .02), M.cal, g); cl.position.set(-rr * .60, rr * .12, hz - .03); cl.rotation.z = .5;
      }
      var hub = add(new T.CylinderGeometry(.06, .075, .05, 24), cfg.discRim ? M.chrome : M.rim, g); hub.rotation.x = Math.PI / 2; hub.position.z = hz + .012;
      var nut = add(new T.CylinderGeometry(.028, .028, .02, 6), M.chrome, g); nut.rotation.x = Math.PI / 2; nut.position.z = hz + .045;
      return g;
    }
    var wheels = [];
    [[axF, 1], [axF, -1], [axR, 1], [axR, -1]].forEach(function (p) {
      var w = wheel(), hwv = halfW(U(p[0])); w.position.set(p[0], wr, p[1] * (hwv - tw / 2 - .012)); if (p[1] < 0) w.rotation.y = Math.PI;
      w.name = 'bvwheel'; group.add(w); wheels.push(w);
    });

    /* ----- spiegels ----- */
    [-1, 1].forEach(function (sd) {
      var mu = gh.a + .045, my = halfW(mu) * gh.hw;
      var mg = add(new T.SphereGeometry(1, 16, 12), cfg.roof || cfg.blackRoofline ? M.gloss : M.paint); mg.scale.set(.07, .045, .085);
      mg.position.set(X(mu), bodyZAt(mu, my) + .10, sd * (my + .085));
      var st = add(new T.BoxGeometry(.03, .02, .14), M.black); st.position.set(X(mu), bodyZAt(mu, my) + .07, sd * (my + .02));
    });

    /* ----- voor- en achterkant ----- */
    function capInfo(u) { var f = u < .5 ? .86 : .8, zc = (gc + top(u)) / 2 + .03; return { x: X(u), z0: zc + (gc - zc) * f, z1: zc + (top(u) - zc) * f, hw: halfW(u) * f }; }
    var cf = capInfo(0), cr = capInfo(1), fx = cf.x - .004, rx2 = cr.x + .004;
    function box(wx, hy, dz, mat, x, y, z) { var b = add(new T.BoxGeometry(wx, hy, dz), mat); b.position.set(x, y, z); return b; }
    var pt = plateTexture(), pm = new T.MeshStandardMaterial({ map: pt, roughness: .5 });
    var fh = cf.z1 - cf.z0;
    if (cfg.front === 'rr') {
      var gm = new T.MeshStandardMaterial({ map: slatTexture(true), metalness: .35, roughness: .3 }); gm.map.repeat.set(2.5, 1);
      box(.10, fh * .92, .86, M.chrome, fx - .03, cf.z0 + fh * .56, 0); box(.02, fh * .80, .76, gm, fx - .085, cf.z0 + fh * .55, 0);
      var soe = add(new T.ConeGeometry(.025, .09, 8), M.chrome); soe.position.set(fx + .02, cf.z1 + .09, 0);
      [-1, 1].forEach(function (sd) { box(.02, .09, .26, M.head, fx, cf.z0 + fh * .78, sd * .66); var rl = add(new T.CylinderGeometry(.075, .075, .02, 20), M.head); rl.rotation.z = Math.PI / 2; rl.position.set(fx, cf.z0 + fh * .48, sd * .64); });
    } else if (cfg.front === 'bentley') {
      var bm = new T.MeshStandardMaterial({ map: slatTexture(false), metalness: .8, roughness: .3 }); bm.map.repeat.set(4, 2);
      box(.03, fh * .50, .98, M.chrome, fx, cf.z0 + fh * .64, 0); box(.02, fh * .44, .92, bm, fx - .02, cf.z0 + fh * .64, 0);
      [-1, 1].forEach(function (sd) { [[.60, .105], [.79, .07]].forEach(function (p) { var rl = add(new T.CylinderGeometry(p[1], p[1], .03, 24), M.head); rl.rotation.z = Math.PI / 2; rl.position.set(fx + (p[0] > .7 ? .05 : 0), cf.z0 + fh * .70, sd * p[0] * cf.hw * 1.22); }); });
    }
    var fp = add(new T.PlaneGeometry(.50, .11), pm); fp.rotation.y = -Math.PI / 2; fp.position.set(fx - .013 - (cfg.front === 'rr' ? .08 : cfg.front === 'bentley' ? .02 : 0), cf.z0 + fh * (face === 'audi' || face === 'gtr' || face === 'amg' ? .34 : face === 'urus' ? .26 : .24), 0);
    if (cfg.splitter) box(.24, .018, cf.hw * 2.25, M.black, cf.x + .07, gc - .005, 0);
    box(cfg.wb - 2 * Ra - .06, .05, .05, M.black, (axF + axR) / 2, gc + .012, halfW(.5) - .02); box(cfg.wb - 2 * Ra - .06, .05, .05, M.black, (axF + axR) / 2, gc + .012, -halfW(.5) + .02);

    var rh = cr.z1 - cr.z0, tl = cfg.tl;
    function rcyl(r, y, z, mat, len) { var c = add(new T.CylinderGeometry(r, r, len || .03, 28), mat); c.rotation.z = Math.PI / 2; c.position.set(rx2 + (len ? -len / 2 + .03 : 0), y, z); return c; }
    if (tl === 'bar1') box(.02, .03, cr.hw * 1.86, M.tail, rx2, cr.z1 - rh * .16, 0);
    if (tl === 'bar2') [-1, 1].forEach(function (sd) { box(.02, .035, cr.hw * .62, M.tail, rx2, cr.z1 - rh * .2, sd * cr.hw * .58); });
    if (tl === 'round1' || tl === 'round1bar') [-1, 1].forEach(function (sd) { rcyl(.085, cr.z1 - rh * .24, sd * cr.hw * .66, M.tail); });
    if (tl === 'round1bar') box(.02, .02, cr.hw * 1.0, M.tail, rx2, cr.z1 - rh * .24, 0);
    if (tl === 'round2') [-1, 1].forEach(function (sd) { rcyl(.078, cr.z1 - rh * .25, sd * cr.hw * .78, M.tail); rcyl(.07, cr.z1 - rh * .25, sd * cr.hw * .52, M.tail); });
    if (tl === 'vert') [-1, 1].forEach(function (sd) { box(.02, rh * .3, .10, M.tail, rx2, cr.z1 - rh * .3, sd * cr.hw * .86); });
    if (tl === 'ovalb') [-1, 1].forEach(function (sd) { var o = rcyl(.09, cr.z1 - rh * .3, sd * cr.hw * .70, M.tail); o.scale.z = 1.7; });
    box(.18, rh * .22, cr.hw * 1.6, M.black, cr.x - .07, cr.z0 + rh * .1, 0);
    if (sporty) [-2, -1, 0, 1, 2].forEach(function (k2) { box(.22, rh * .2, .014, M.gloss, cr.x - .04, cr.z0 + rh * .09, k2 * cr.hw * .3); });
    var rp = add(new T.PlaneGeometry(.50, .11), pm); rp.rotation.y = Math.PI / 2; rp.position.set(rx2 + .012, cr.z0 + rh * (tl === 'bar1' ? .42 : .40), 0);
    if (cfg.exh && cfg.exh[0] && cfg.exh[0][1] > .38 && cfg.exh.length < 3 && Math.abs(cfg.exh[0][0]) < .3) rp.position.y = cr.z0 + rh * .2;

    var exhausts = [];
    (cfg.exh || []).forEach(function (p) {
      var r = cfg.exhBig ? .055 : .042, yy = cr.z0 + rh * p[1], zz = p[0] * (Math.abs(p[0]) > .3 ? cr.hw / .62 * .62 : 1);
      var ex = add(new T.CylinderGeometry(r, r, .12, 20, 1, true), M.chrome); ex.rotation.z = Math.PI / 2; ex.position.set(rx2 - .03, yy, zz);
      if (cfg.exhShape === 'oval') ex.scale.set(1, 1, 1.7); if (cfg.exhShape === 'square') ex.scale.set(1, 1, 1.25);
      var inn = add(new T.CircleGeometry(r * .92, 20), M.under); inn.rotation.y = Math.PI / 2; inn.position.set(rx2 - .02, yy, zz);
      exhausts.push({ pos: new T.Vector3(rx2 + .06, yy, zz), dir: new T.Vector3(1, 0, 0) });
    });
    if (cfg.topExh) [-1, 1].forEach(function (sd) {
      var eu = .865, ey = bodyZAt(eu, .13);
      var ex = add(new T.CylinderGeometry(.055, .055, .10, 20, 1, true), M.chrome); ex.position.set(X(eu), ey + .0, sd * .13); ex.rotation.z = -.35;
      exhausts.push({ pos: new T.Vector3(X(eu) + .03, ey + .1, sd * .13), dir: new T.Vector3(.3, 1, 0) });
    });

    /* ----- spoilers ----- */
    var deck = top(.97);
    if (cfg.wing === 'gtr') { box(.28, .02, W * .80, M.gloss, L / 2 - .2, deck + .24, 0); [-1, 1].forEach(function (sd) { box(.30, .11, .015, M.gloss, L / 2 - .2, deck + .215, sd * W * .40); box(.10, .24, .03, M.gloss, L / 2 - .24, deck + .11, sd * W * .25); }); }
    if (cfg.wing === 'gt3') { var wy = H - .06; box(.32, .022, W * .86, M.gloss, L / 2 - .16, wy, 0); [-1, 1].forEach(function (sd) { box(.34, .13, .015, M.gloss, L / 2 - .16, wy - .03, sd * W * .43); var nk = box(.05, wy - top(.9) + .06, .025, M.gloss, L / 2 - .30, (wy + top(.9)) / 2 + .03, sd * W * .2); nk.rotation.z = -.35; }); }
    if (cfg.wing === 'lt') { box(.22, .018, W * .82, M.gloss, L / 2 - .06, deck + .06, 0); [-1, 1].forEach(function (sd) { box(.24, .08, .015, M.gloss, L / 2 - .06, deck + .04, sd * W * .41); box(.08, .08, .03, M.gloss, L / 2 - .1, deck + .02, sd * W * .25); }); }

    /* ----- witte lijntekening + vlakken waarmee de auto van neus tot staart verschijnt ----- */
    var uni = makeUni(), lp = [], v1 = new T.Vector3(), v2 = new T.Vector3();
    group.updateMatrixWorld(true);
    group.traverse(function (o) {
      if (!o.isMesh) return; o.frustumCulled = false;
      (Array.isArray(o.material) ? o.material : [o.material]).forEach(function (mt) { patchSolid(mt, uni); });
      if (o.material === M.under || o.material === M.seam || (o.material === M.int && o.parent === group)) return;
      var eg = new T.EdgesGeometry(o.geometry, 34), ea = eg.attributes.position.array;
      for (var q = 0; q < ea.length; q += 3) { v1.set(ea[q], ea[q + 1], ea[q + 2]).applyMatrix4(o.matrixWorld); lp.push(v1.x, v1.y, v1.z); }
      eg.dispose();
    });
    function contour(fn, list, u0, u1, nn) { list.forEach(function (deg) { for (var q = 0; q < nn; q++) { fn(u0 + (u1 - u0) * q / nn, deg * DEG, v1); fn(u0 + (u1 - u0) * (q + 1) / nn, deg * DEG, v2); lp.push(v1.x, v1.y, v1.z, v2.x, v2.y, v2.z); } }); }
    contour(bs, [0, Hd(.8), -Hd(.8), Hd(.35), -Hd(.35)], .004, .996, 96);
    contour(gsurf, [0, tSide, -tSide], gh.a, cfg.open ? gh.b - .012 : gh.d, 30);
    var ribT = range(-1, 1, 44).map(thMap);
    range(.04, .96, 13).forEach(function (ru) { if (ru > tub.a && ru < tub.b && cfg.open) return; for (var q = 0; q < ribT.length - 1; q++) { bs(ru, ribT[q], v1); bs(ru, ribT[q + 1], v2); lp.push(v1.x, v1.y, v1.z, v2.x, v2.y, v2.z); } });
    var lines = makeLines(lp, uni); group.add(lines);
    var lampH = [], lampT = [];
    if (cfg.hl) { bs((cfg.hl.u0 + cfg.hl.u1) / 2, (cfg.hl.t0 + cfg.hl.t1) / 2 * DEG, v1); lampH.push(new T.Vector3(v1.x - .03, v1.y, v1.z), new T.Vector3(v1.x - .03, v1.y, -v1.z)); }
    else lampH.push(new T.Vector3(fx - .04, cf.z0 + fh * .7, cf.hw * .78), new T.Vector3(fx - .04, cf.z0 + fh * .7, -cf.hw * .78));
    lampT.push(new T.Vector3(rx2 + .04, cr.z1 - rh * .22, cr.hw * .6), new T.Vector3(rx2 + .04, cr.z1 - rh * .22, -cr.hw * .6));
    return { lamps: { head: lampH, tail: lampT }, lines: lines, uni: uni, wr: wr, group: group, exhausts: exhausts, head: M.head, tail: M.tail, screen: M.screen, L: L, W: W, H: H, wheels: wheels, driver: new T.Vector3(sx + .1, seatY + .62, sz) };
  }

  /* ----- gescand model (Bugatti Veyron) ----- */
  /* compacte indexlijst: verschil met de vorige waarde, in 1 tot 3 bytes */
  function dIdx(str, cnt) { var bin = atob(str), out = new Uint32Array(cnt), p = 0, prev = 0, i = 0, z, sh, c; while (i < cnt) { z = 0; sh = 1; do { c = bin.charCodeAt(p++); z += (c & 127) * sh; sh *= 128; } while (c & 128); prev += (z % 2) ? -(z + 1) / 2 : z / 2; out[i++] = prev; } return out; }
  function b64(str, Type) { var bin = atob(str), n = bin.length, u8 = new Uint8Array(n); for (var i = 0; i < n; i++) u8[i] = bin.charCodeAt(i); return new Type(u8.buffer); }
  function dataTex(url, srgb) { var t = new T.Texture(), im = new Image(); im.onload = function () { t.image = im; t.needsUpdate = true; }; im.src = url; t.flipY = false; t.anisotropy = 8; if (srgb) t.colorSpace = T.SRGBColorSpace; return t; }
  function buildScan(id, md) {
    var L = md.L, P = b64(md.pos, Int16Array), n = md.n, pos = new Float32Array(n * 3), i, yMin = 9, yMax = -9, zMax = 0, k = L / 2 / 32767;
    for (i = 0; i < n * 3; i += 3) { pos[i] = P[i] * k; pos[i + 1] = P[i + 1] * k; pos[i + 2] = P[i + 2] * k; yMin = Math.min(yMin, pos[i + 1]); yMax = Math.max(yMax, pos[i + 1]); zMax = Math.max(zMax, Math.abs(pos[i + 2])); }
    for (i = 1; i < n * 3; i += 3) pos[i] -= yMin;
    var geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3));
    geo.setAttribute('normal', new T.BufferAttribute(b64(md.nor, Int8Array), 3, true)); geo.setAttribute('uv', new T.BufferAttribute(b64(md.uv, Uint16Array), 2, true));
    geo.setIndex(new T.BufferAttribute(md.ni ? dIdx(md.idx, md.ni) : b64(md.idx, Uint32Array), 1));
    if (md.flip) geo.rotateY(Math.PI);
    var orm = dataTex(md.orm), uni = makeUni();
    var mat = new T.MeshPhysicalMaterial({ map: dataTex(md.map, true), roughnessMap: orm, metalnessMap: orm, normalMap: dataTex(md.nrm), normalScale: new T.Vector2(.22, .22), color: md.tint ? new T.Color(md.tint[0], md.tint[1], md.tint[2]) : new T.Color(1.2, 1.2, 1.2), metalness: .5, roughness: .5, clearcoat: 1, clearcoatRoughness: .035, envMapIntensity: 1.5 });
    patchSolid(mat, uni);
    var glow = { on: { value: 0 }, pts: { value: [new T.Vector4(0, -9, 0, 0), new T.Vector4(0, -9, 0, 0), new T.Vector4(0, -9, 0, 0), new T.Vector4(0, -9, 0, 0), new T.Vector4(0, -9, 0, 1), new T.Vector4(0, -9, 0, 1)] } }, prevC = mat.onBeforeCompile;
    mat.onBeforeCompile = function (sh) {
      prevC(sh); sh.uniforms.uGl = glow.on; sh.uniforms.uGp = glow.pts;
      sh.vertexShader = 'varying vec3 vGW;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vGW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = 'varying vec3 vGW;\nuniform float uGl;\nuniform vec4 uGp[6];\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n if (uGl > 0.0) { for (int gi = 0; gi < 6; gi++) { float gm = 1.0 - smoothstep(0.10, 0.26, distance(vGW, uGp[gi].xyz)); if (gm > 0.0) { vec3 gc = diffuseColor.rgb; float gl = max(gc.r, max(gc.g, gc.b)); if (uGp[gi].w < 0.5) totalEmissiveRadiance += vec3(0.86, 0.92, 1.0) * smoothstep(0.30, 0.75, gl) * gm * uGl * 3.0; else totalEmissiveRadiance += vec3(1.0, 0.05, 0.03) * smoothstep(0.06, 0.3, gc.r - max(gc.g, gc.b)) * gm * uGl * 3.0; } } }');
    };
    var group = new T.Group(), mesh = new T.Mesh(geo, mat); mesh.frustumCulled = false; group.add(mesh);
    var allIdx = geo.index.array;
    if (md.gidx) { /* ruiten als strak, donker glas */
      var gi = b64(md.gidx, Uint32Array), gg = new T.BufferGeometry(); ['position', 'normal', 'uv'].forEach(function (nm) { gg.setAttribute(nm, geo.attributes[nm]); }); gg.setIndex(new T.BufferAttribute(gi, 1));
      var gm = new T.MeshPhysicalMaterial({ color: 0x05070a, metalness: .35, roughness: .03, clearcoat: 1, clearcoatRoughness: .02, envMapIntensity: 2.4 }); patchSolid(gm, uni);
      var gme = new T.Mesh(gg, gm); gme.frustumCulled = false; group.add(gme);
      var cat = new Uint32Array(allIdx.length + gi.length); cat.set(allIdx); cat.set(gi, allIdx.length); allIdx = cat;
    }
    /* strakke lijntekening: doorsneden van het model in plaats van losse randjes */
    var lp = [], ia = allIdx, pa2 = geo.attributes.position.array, yTop = yMax - yMin;
    function slice(axis, val) {
      for (var t = 0; t < ia.length; t += 3) {
        var a0 = ia[t] * 3, a1 = ia[t + 1] * 3, a2 = ia[t + 2] * 3, d0 = pa2[a0 + axis] - val, d1 = pa2[a1 + axis] - val, d2 = pa2[a2 + axis] - val;
        if ((d0 > 0) === (d1 > 0) && (d1 > 0) === (d2 > 0)) continue;
        var pr = [[a0, a1, d0, d1], [a1, a2, d1, d2], [a2, a0, d2, d0]], cnt = 0;
        for (var e = 0; e < 3 && cnt < 2; e++) { var p = pr[e]; if ((p[2] > 0) === (p[3] > 0)) continue; var f = p[2] / (p[2] - p[3]); lp.push(pa2[p[0]] + (pa2[p[1]] - pa2[p[0]]) * f, pa2[p[0] + 1] + (pa2[p[1] + 1] - pa2[p[0] + 1]) * f, pa2[p[0] + 2] + (pa2[p[1] + 2] - pa2[p[0] + 2]) * f); cnt++; }
        if (cnt === 1) lp.length -= 3;
      }
    }
    /* alleen de buitenste omtrek per doorsnede, licht gladgestreken */
    function pts(axis, val) { /* punten dicht op elkaar langs elke snijlijn, zodat grote vlakken geen gaten geven */
      lp.length = 0; slice(axis, val); var r = [], q, k2;
      for (q = 0; q + 5 < lp.length; q += 6) { var dx = lp[q + 3] - lp[q], dy = lp[q + 4] - lp[q + 1], dz = lp[q + 5] - lp[q + 2], st = Math.max(1, Math.ceil(Math.hypot(dx, dy, dz) / .012)); for (k2 = 0; k2 <= st; k2++) r.push(lp[q] + dx * k2 / st, lp[q + 1] + dy * k2 / st, lp[q + 2] + dz * k2 / st); }
      lp.length = 0; return r;
    }
    function smooth(a) { var o = a.slice(), n2 = a.length; for (var q = 0; q < n2; q++) { var p0 = a[(q - 1 + n2) % n2], p1 = a[q], p2 = a[(q + 1) % n2]; if (p0 != null && p1 != null && p2 != null) o[q] = (p0 + p1 * 2 + p2) / 4; } return o; }
    function med(a) { var o = a.slice(), n2 = a.length; for (var q = 0; q < n2; q++) { var w = [a[(q - 2 + n2) % n2], a[(q - 1 + n2) % n2], a[q], a[(q + 1) % n2], a[(q + 2) % n2]]; if (w.indexOf(null) > -1) continue; w.sort(function (x, y) { return x - y; }); o[q] = w[2]; } return o; }
    var out = [], NB = 96, NX = 140;
    function ring(x) {
      var p = pts(0, x), rad = new Array(NB).fill(null), yc = yTop * .42, q;
      for (q = 0; q < p.length; q += 3) { var dy = p[q + 1] - yc, dz = p[q + 2], b = Math.floor((Math.atan2(dy, dz) + Math.PI) / (2 * Math.PI) * NB) % NB, rr = Math.hypot(dy, dz); if (rad[b] == null || rr > rad[b]) rad[b] = rr; }
      rad = smooth(smooth(med(rad)));
      for (q = 0; q < NB; q++) { var q2 = (q + 1) % NB; if (rad[q] == null || rad[q2] == null) continue; var a = (q + .5) / NB * 2 * Math.PI - Math.PI, a2 = (q2 + .5) / NB * 2 * Math.PI - Math.PI; out.push(x, yc + Math.sin(a) * rad[q], Math.cos(a) * rad[q], x, yc + Math.sin(a2) * rad[q2], Math.cos(a2) * rad[q2]); }
    }
    function rails(axis, val, other, sides) { /* omtrek langs de lengte: hoogste/laagste (of buitenste) punt per stukje */
      var p = pts(axis, val), hi = new Array(NX).fill(null), lo = new Array(NX).fill(null), q;
      for (q = 0; q < p.length; q += 3) { var b = Math.min(NX - 1, Math.max(0, Math.floor((p[q] + L / 2) / L * NX))), v = p[q + other]; if (hi[b] == null || v > hi[b]) hi[b] = v; if (lo[b] == null || v < lo[b]) lo[b] = v; }
      [hi, lo].forEach(function (arr, n3) { if (sides === 1 && n3) return; arr = smooth(smooth(med(arr))); for (q = 0; q < NX - 1; q++) { if (arr[q] == null || arr[q + 1] == null) continue; var xa = -L / 2 + (q + .5) / NX * L, xb = -L / 2 + (q + 1.5) / NX * L, A = [xa, 0, 0], B = [xb, 0, 0]; A[axis] = val; B[axis] = val; A[other] = arr[q]; B[other] = arr[q + 1]; out.push(A[0], A[1], A[2], B[0], B[1], B[2]); } });
    }
    /* staat de lijntekening al in het modelbestand, dan hoeft de telefoon hem niet meer uit te rekenen */
    if (md.lines) { var lq = b64(md.lines, Int16Array); lp = new Float32Array(lq.length); for (i = 0; i < lq.length; i++) lp[i] = lq[i] * k; } else {
    for (i = 1; i < 13; i++) ring(-L / 2 + L * i / 13);
    rails(2, 0, 1, 1); rails(2, .5, 1, 1); rails(2, -.5, 1, 1);
    [.24, .5, .76].forEach(function (f) { if (f < yTop) rails(1, f, 2, 2); });
    lp = out;
    if (md.cut) md.cut.x.forEach(function (cx) { [1, -1].forEach(function (sd) { [.355, .27, .1].forEach(function (rr) { for (var q = 0; q < 48; q++) { var a = q / 48 * 6.2832, b = (q + 1) / 48 * 6.2832; lp.push(cx + Math.cos(a) * rr, md.cut.y + Math.sin(a) * rr, sd * zMax * .985, cx + Math.cos(b) * rr, md.cut.y + Math.sin(b) * rr, sd * zMax * .985); } }); }); });
    /* herkenbare details erbij: grille, koplampen, spoiler en achterkant (wielen blijven strakke cirkels) */
    var eg = new T.EdgesGeometry(geo, 34), ea = eg.attributes.position.array, hl2 = L / 2;
    for (i = 0; i < ea.length; i += 6) {
      var ex = (ea[i] + ea[i + 3]) / 2, ey = (ea[i + 1] + ea[i + 4]) / 2, ez2 = Math.abs((ea[i + 2] + ea[i + 5]) / 2), keep = false;
      if (ex > hl2 - .78 && ey > .93) keep = true;
      if (ex < -hl2 + .43 && ez2 < .38 && ey < .82 && ey > .12) keep = true;
      if (ex < -hl2 + .98 && ex > -hl2 + .08 && ey > .5 && ey < .8 && ez2 > .36) keep = true;
      if (ex > hl2 - .23 && ey > .45 && ey < .85) keep = true;
      if (keep) lp.push(ea[i], ea[i + 1], ea[i + 2], ea[i + 3], ea[i + 4], ea[i + 5]);
    }
    eg.dispose();
    if (window.BV_BAKE) md.__lines = lp.slice();
    }
    var lines = makeLines(lp, uni); group.add(lines);
    var dummy = function () { return new T.MeshBasicMaterial({ color: 0x000000 }); }, H = yMax - yMin, W = zMax * 2, wheels = [];
    if (md.plates) {
      var pm = new T.MeshStandardMaterial({ map: plateTexture(), roughness: .5 }), rc = new T.Raycaster(); patchSolid(pm, uni); geo.computeBoundingSphere(); geo.computeBoundingBox();
      /* kenteken plat op de neus of de staart: het verste punt van de carrosserie onder de plaat bepaalt waar hij zit */
      var bkm = new T.MeshStandardMaterial({ color: 0x08080a, roughness: .6 }); patchSolid(bkm, uni);
      md.plates.forEach(function (pl, pn) {
        var w = pl[3] || .52, h = w * .215, far = null, dir = pl[0];
        if (md.pf) far = md.pf[pn]; else for (var gy = -1; gy <= 1; gy++) for (var gz = -2; gz <= 2; gz++) { rc.set(new T.Vector3(dir * 4, pl[1] + gy * h / 2, pl[2] + gz * w / 4), new T.Vector3(-dir, 0, 0)); var hit = rc.intersectObject(mesh, false)[0]; if (hit && (far === null || hit.point.x * dir > far * dir)) far = hit.point.x; }
        if (window.BV_BAKE) (md.__pf = md.__pf || [])[pn] = far;
        if (far === null || far === undefined) return;
        var bk = new T.Mesh(new T.BoxGeometry(.02, h + .014, w + .014), bkm); bk.position.set(far + dir * .008, pl[1], pl[2]); group.add(bk);
        var pp = new T.Mesh(new T.PlaneGeometry(w, h), pm); pp.rotation.y = dir < 0 ? -Math.PI / 2 : Math.PI / 2; pp.position.set(far + dir * .0195, pl[1], pl[2]); group.add(pp);
      });
    }
    /* lampen: straal van voor en van achter op de carrosserie, op de opgegeven hoogte en breedte */
    var scanLamps = { head: [], tail: [] }, lmp = md.lamps || { h: [[H * .52, W * .34]], t: [[H * .66, W * .28]] }, rc2 = new T.Raycaster(); geo.computeBoundingSphere(); geo.computeBoundingBox();
    if (md.lpos) ['head', 'tail'].forEach(function (nm) { scanLamps[nm] = md.lpos[nm].map(function (v) { return new T.Vector3(v[0], v[1], v[2]); }); });
    else [['head', lmp.h, -1], ['tail', lmp.t, 1]].forEach(function (k) { k[1].forEach(function (q) { [1, -1].forEach(function (sd) {
      rc2.set(new T.Vector3(k[2] * L, q[0], sd * q[1]), new T.Vector3(-k[2], 0, 0)); var hit = rc2.intersectObject(mesh, false)[0];
      scanLamps[k[0]].push(hit ? new T.Vector3(hit.point.x + k[2] * .04, q[0], sd * q[1]) : new T.Vector3(k[2] * (L / 2 - .3), q[0], sd * q[1]));
    }); }); });
    if (window.BV_BAKE) md.__lpos = { head: scanLamps.head.map(function (v) { return [v.x, v.y, v.z]; }), tail: scanLamps.tail.map(function (v) { return [v.x, v.y, v.z]; }) };
    if (md.cut) {
      /* wielen lossnijden uit de scan zodat ze kunnen draaien */
      var ix = geo.index.array, pa = geo.attributes.position.array, ct = md.cut, body = [], wi2 = [[], [], [], []], r2 = ct.r * ct.r, q, a3, w3, inside, c3, vx, vy, vz;
      if (md.parts) { var o4 = 0, cutP = function (n5) { var s = ix.subarray(o4, o4 + md.parts[n5]); o4 += md.parts[n5]; return s; }; body = cutP(0); wi2 = [cutP(1), cutP(2), cutP(3), cutP(4)]; }
      else for (q = 0; q < ix.length; q += 3) {
        w3 = -1;
        for (c3 = 0; c3 < 3; c3++) {
          a3 = ix[q + c3] * 3; vx = pa[a3]; vy = pa[a3 + 1]; vz = pa[a3 + 2]; inside = -1;
          if (Math.abs(vz) > ct.zin) { var ax = vx < 0 ? 0 : 1, dx = vx - ct.x[ax], dy = vy - ct.y; if (dx * dx + dy * dy < r2) inside = ax * 2 + (vz > 0 ? 0 : 1); }
          if (c3 === 0) w3 = inside; else if (inside !== w3) w3 = -1;
          if (w3 < 0) break;
        }
        var tg = w3 < 0 ? body : wi2[w3]; tg.push(ix[q], ix[q + 1], ix[q + 2]);
      }
      if (window.BV_BAKE) md.__parts = [body].concat(wi2);
      geo.setIndex(md.parts ? new T.BufferAttribute(body, 1) : body);
      wi2.forEach(function (arr, n4) {
        if (!arr.length) return; var wg = new T.BufferGeometry(); ['position', 'normal', 'uv'].forEach(function (nm) { wg.setAttribute(nm, geo.attributes[nm]); }); wg.setIndex(md.parts ? new T.BufferAttribute(arr, 1) : arr);
        var cx4 = ct.x[n4 >> 1], hold = new T.Group(), wm = new T.Mesh(wg, mat); wm.frustumCulled = false; wm.position.set(-cx4, -ct.y, 0);
        hold.position.set(cx4, ct.y, 0); hold.name = 'bvwheel'; hold.userData.sgn = 1; hold.add(wm); group.add(hold); wheels.push(hold);
      });
    }
    scanLamps.head.slice(0, 4).forEach(function (v, q) { glow.pts.value[q].set(v.x, v.y, v.z, 0); }); scanLamps.tail.slice(0, 2).forEach(function (v, q) { glow.pts.value[4 + q].set(v.x, v.y, v.z, 1); });
    return { glow: glow.on, lamps: scanLamps, scan: true, mesh: mesh, lines: lines, uni: uni, wr: .36, group: group, exhausts: (md.exh || []).map(function (e) { return { pos: new T.Vector3(e[0], e[1], e[2]), dir: new T.Vector3(1, 0, 0) }; }), head: dummy(), tail: dummy(), screen: dummy(), L: L, W: W, H: H, wheels: wheels, driver: new T.Vector3(0, .9, .35) };
  }
  window.BVCar = { buildScan: buildScan, build: build, has: function (id) { return !!CARS[id]; }, plate: plateTexture, patchSolid: patchSolid, makeUni: makeUni, makeLines: makeLines };
})();
