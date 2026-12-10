/* Buena Vida Experience: rijsimulatie als hologram binnen de cirkel van de showroom */
(function () {
  'use strict';
  var T = THREE, R = 3.72, SITE = window.SITE || {}, GOLD = SITE.holo || 0xe9cdb6, WHITE = 0xffffff;
  var uSim = { value: new T.Vector2(0, R) };
  function mod(a, n) { return ((a % n) + n) % n; }
  /* alles in de simulatie lost op richting de rand van de cirkel */
  function holo(m) {
    m.transparent = true; m.depthWrite = false; m.blending = T.AdditiveBlending;
    m.onBeforeCompile = function (sh) {
      sh.uniforms.uSim = uSim;
      sh.vertexShader = 'varying vec3 vSW;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vSW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = 'varying vec3 vSW;\nuniform vec2 uSim;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.a *= uSim.x * (1.0 - smoothstep(uSim.y * 0.6, uSim.y * 0.985, length(vSW.xz)));');
    };
    return m;
  }
  var mGold, mDim, mWhite, mStreak, mFill, mGlow, root, items = [], birds = [], dome, road, roadTex, streaks, sPos, sData = [], N = 190, s = 0;
  function seg(arr, mat) { var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(arr, 3)); var l = new T.LineSegments(g, mat); l.frustumCulled = false; return l; }
  function poly(pts, close) { var a = []; for (var i = 0; i < pts.length - 1; i++) a.push(pts[i][0], pts[i][1], pts[i][2], pts[i + 1][0], pts[i + 1][1], pts[i + 1][2]); if (close) { var l = pts[pts.length - 1]; a.push(l[0], l[1], l[2], pts[0][0], pts[0][1], pts[0][2]); } return a; }
  function put(o, base, span, k, z, y) { o.position.set(0, y || 0, z || 0); root.add(o); items.push({ o: o, b: base, s: span, k: k || 1 }); return o; }

  function lamp(sd) {
    var a = poly([[0, 0, 0], [0, 2.7, 0], [0, 2.9, -sd * .75]]);
    a = a.concat(poly([[-.16, 2.9, -sd * .75], [.16, 2.9, -sd * .75], [.16, 2.82, -sd * .95], [-.16, 2.82, -sd * .95]], true));
    a.push(0, 2.84, -sd * .85, -.5, 0, -sd * 1.5, 0, 2.84, -sd * .85, .5, 0, -sd * 1.5);
    var g = new T.Group(); g.add(seg(a, mGold));
    var head = new T.Mesh(new T.PlaneGeometry(.34, .2), mGlow); head.rotation.x = -Math.PI / 2; head.position.set(0, 2.85, -sd * .85); head.frustumCulled = false; g.add(head);
    var cg = new T.BufferGeometry(); cg.setAttribute('position', new T.Float32BufferAttribute([0, 2.84, -sd * .85, -.5, 0, -sd * 1.5, .5, 0, -sd * 1.5], 3)); var cone = new T.Mesh(cg, mFill); cone.frustumCulled = false; g.add(cone);
    return g;
  }
  function tree() {
    var h = 1.7 + Math.random() * 1.1, a = [0, 0, 0, 0, h * .45, 0], pts = [], n = 9;
    for (var i = 0; i < n; i++) { var q = i / n * Math.PI * 2, r = .45 + Math.random() * .3; pts.push([Math.cos(q) * r, h * .68 + Math.sin(q) * r * 1.15, (Math.random() - .5) * .3]); }
    a = a.concat(poly(pts, true)); a.push(0, h * .45, 0, pts[2][0], pts[2][1], 0, 0, h * .45, 0, pts[6][0] * .4, pts[6][1], 0);
    return seg(a, mDim);
  }
  function building() {
    var w = 1.1 + Math.random() * 1.0, h = 2.2 + Math.random() * 2.2, d = .7, a = [], x0 = -w / 2, x1 = w / 2;
    [[-d / 2], [d / 2]].forEach(function (zz) { a = a.concat(poly([[x0, 0, zz[0]], [x0, h, zz[0]], [x1, h, zz[0]], [x1, 0, zz[0]]])); });
    [[x0, 0], [x0, h], [x1, h], [x1, 0]].forEach(function (c) { a.push(c[0], c[1], -d / 2, c[0], c[1], d / 2); });
    for (var y = .5; y < h - .3; y += .5) for (var x = x0 + .2; x < x1 - .25; x += .36) if (Math.random() < .6) a.push(x, y, -d / 2, x + .2, y, -d / 2);
    var g = new T.Group(); g.add(seg(a, mDim));
    var f = new T.Mesh(new T.PlaneGeometry(w, h), mFill); f.position.set(0, h / 2, 0); f.frustumCulled = false; g.add(f); return g;
  }
  function sign() {
    var g = new T.Group(), z0 = -.8, z1 = .8, y0 = 1.9, y1 = 2.7;
    g.add(seg(poly([[0, y0, z0], [0, y1, z0], [0, y1, z1], [0, y0, z1]], true).concat([0, 0, z0 + .2, 0, y0, z0 + .2, 0, 0, z1 - .2, 0, y0, z1 - .2]), mGold));
    var c = document.createElement('canvas'); c.width = 512; c.height = 256; var x = c.getContext('2d');
    x.fillStyle = 'rgba(30,70,160,.55)'; x.fillRect(0, 0, 512, 256); x.fillStyle = '#fff'; x.textAlign = 'center';
    x.font = 'bold 76px Arial'; x.fillText((SITE.sign || ['A2', 'Showroom'])[0], 256, 100); x.font = 'bold 66px Arial'; x.fillText((SITE.sign || ['A2', 'Showroom'])[1], 256, 200);
    var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
    var sm2 = holo(new T.MeshBasicMaterial({ map: t, opacity: .9 }));
    [1, -1].forEach(function (d) { var p = new T.Mesh(new T.PlaneGeometry(z1 - z0 - .08, y1 - y0 - .06), sm2); p.rotation.y = d * Math.PI / 2; p.position.set(d * .01, (y0 + y1) / 2, 0); p.frustumCulled = false; g.add(p); });
    return g;
  }
  function bird() {
    var g = new T.Group(), sp = .34 + Math.random() * .2;
    [1, -1].forEach(function (sd) { var w = seg([0, 0, 0, .05, .02, sd * sp * .55, .05, .02, sd * sp * .55, -.04, -.02, sd * sp], mWhite); g.add(w); });
    g.userData = { ph: Math.random() * 6, y: 2.0 + Math.random() * 1.1, f: 8 + Math.random() * 4 }; birds.push(g); return g;
  }

  /* skyline: rustige silhouetten van gebouwen op de rand van de cirkel */
  var skyTex = [];
  function skyline(sd) {
    var c = document.createElement('canvas'); c.width = 1024; c.height = 256; var x = c.getContext('2d'), px = 20, i;
    x.clearRect(0, 0, 1024, 256); x.lineWidth = 2.5; x.strokeStyle = 'rgba(233,205,182,.95)';
    while (px < 960) {
      var w = 48 + Math.random() * 70, h = 60 + Math.random() * 150; if (px + w > 1004) break;
      x.fillStyle = 'rgba(233,205,182,.07)'; x.fillRect(px, 256 - h, w, h); x.strokeRect(px, 256 - h, w, h + 4);
      if (Math.random() < .4) { x.beginPath(); x.moveTo(px + w / 2, 256 - h); x.lineTo(px + w / 2, 256 - h - 26); x.stroke(); }
      x.fillStyle = 'rgba(233,205,182,.5)'; for (i = 0; i < 5; i++) if (Math.random() < .55) x.fillRect(px + 8 + Math.random() * (w - 22), 256 - h + 12 + Math.random() * (h - 30), 8, 3);
      px += w + 26 + Math.random() * 60;
    }
    var t = new T.CanvasTexture(c); t.wrapS = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.repeat.set(1.6, 1); skyTex.push(t);
    var pos = [], uv = [], idx = [], n = 48, r = R * .965, hgt = 1.9;
    for (i = 0; i <= n; i++) { var a = (22 + 136 * i / n) * Math.PI / 180; pos.push(-Math.cos(a) * r, 0, sd * Math.sin(a) * r, -Math.cos(a) * r, hgt, sd * Math.sin(a) * r); uv.push(i / n, 0, i / n, 1); if (i < n) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
    var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    var m = new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, opacity: .36 });
    m.onBeforeCompile = function (sh) {
      sh.uniforms.uSim = uSim;
      sh.vertexShader = 'varying vec3 vSK;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vSK = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = 'varying vec3 vSK;\nuniform vec2 uSim;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.a *= uSim.x * (1.0 - smoothstep(uSim.y * 0.35, uSim.y * 0.9, abs(vSK.x)));');
    };
    var me = new T.Mesh(g, m); me.frustumCulled = false; me.renderOrder = 3; root.add(me);
  }

  function build(scene) {
    root = new T.Group(); root.visible = false; scene.add(root);
    mGold = holo(new T.LineBasicMaterial({ color: GOLD, opacity: .95 })); mDim = holo(new T.LineBasicMaterial({ color: GOLD, opacity: .8 }));
    mFill = holo(new T.MeshBasicMaterial({ color: GOLD, opacity: .07, side: T.DoubleSide })); mGlow = holo(new T.MeshBasicMaterial({ color: 0xfff1df, opacity: .95, side: T.DoubleSide }));
    mWhite = holo(new T.LineBasicMaterial({ color: WHITE, opacity: 1 })); mStreak = holo(new T.LineBasicMaterial({ color: WHITE, opacity: 0 }));
    /* rijdende weg op het platform */
    var c = document.createElement('canvas'); c.width = c.height = 512; var x = c.getContext('2d'), W = 2 * R, px = function (m) { return 256 - m / W * 512; };
    x.clearRect(0, 0, 512, 512);
    x.fillStyle = 'rgba(233,205,182,.95)'; [1.55, -1.55].forEach(function (z) { x.fillRect(0, px(z) - 2, 512, 4); });
    x.fillStyle = 'rgba(233,205,182,.55)'; [2.9, -2.9].forEach(function (z) { for (var i = 0; i < 4; i++) x.fillRect(i * 128, px(z) - 1.5, 64, 3); });
    x.fillStyle = 'rgba(255,255,255,.9)'; for (var i = 0; i < 2; i++) x.fillRect(i * 256, px(0) - 2.5, 110, 5);
    x.fillStyle = 'rgba(233,205,182,.22)'; for (i = 0; i < 8; i++) x.fillRect(i * 64, px(1.55), 2, px(-1.55) - px(1.55));
    x.fillStyle = 'rgba(233,205,182,.5)'; for (i = 0; i < 16; i++) { x.fillRect(i * 32, px(1.55) - 12, 2, 12); x.fillRect(i * 32, px(-1.55), 2, 12); }
    roadTex = new T.CanvasTexture(c); roadTex.wrapS = roadTex.wrapT = T.RepeatWrapping; roadTex.colorSpace = T.SRGBColorSpace; roadTex.anisotropy = 8;
    var rg = new T.CircleGeometry(R, 72); rg.rotateX(-Math.PI / 2);
    road = new T.Mesh(rg, holo(new T.MeshBasicMaterial({ map: roadTex, opacity: .9 }))); road.position.y = .012; road.renderOrder = 5; root.add(road);
    /* koepel */
    var da = [], k, j;
    for (k = 0; k < 10; k++) { var q = k / 10 * Math.PI, pts = []; for (j = 0; j <= 24; j++) { var e = j / 24 * Math.PI; pts.push([Math.cos(q) * Math.cos(e) * R, Math.sin(e) * R * .98, Math.sin(q) * Math.cos(e) * R]); } da = da.concat(poly(pts)); }
    [.35, .7, 1.05].forEach(function (e) { var pts = []; for (j = 0; j < 64; j++) { var q2 = j / 64 * Math.PI * 2; pts.push([Math.cos(q2) * Math.cos(e) * R, Math.sin(e) * R * .98, Math.sin(q2) * Math.cos(e) * R]); } da = da.concat(poly(pts, true)); });
    dome = seg(da, new T.LineBasicMaterial({ color: GOLD, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending })); dome.renderOrder = 4; root.add(dome);
    /* wat er voorbij komt */
    [1, -1].forEach(function (sd) {
      put(lamp(sd), sd > 0 ? 0 : 5, 10, 1, sd * 2.5); put(lamp(sd), sd > 0 ? 10 : 15, 20, 1, sd * 2.5);
      for (k = 0; k < 4; k++) put(tree(), Math.random() * 26, 26, 1, sd * (2.9 + Math.random() * .35));
    });
    put(sign(), 20, 70, 1, -2.55);
    for (k = 0; k < 8; k++) put(bird(), Math.random() * 18, 18, .32 + Math.random() * .3, (Math.random() - .5) * 4.6);
    /* snelheidsstrepen */
    sPos = new Float32Array(N * 6);
    for (k = 0; k < N; k++) sData.push({ x: (Math.random() - .5) * 2 * R, y: .12 + Math.pow(Math.random(), 1.4) * 3.2, z: (Math.random() - .5) * 2 * R * .92, f: .5 + Math.random() });
    var sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(sPos, 3));
    streaks = new T.LineSegments(sg, mStreak); streaks.frustumCulled = false; streaks.renderOrder = 7; root.add(streaks);
  }

  window.BVDrive = {
    init: function (renderer, scene) { build(scene); },
    update: function (dt, v, mps, amt, t) {
      uSim.value.x = amt; root.visible = amt > .003; if (!root.visible) return;
      var sv = mps * .2, i, r; s += sv * dt;
      roadTex.offset.x = mod(-s / (2 * R), 1);
      for (i = 0; i < items.length; i++) { r = items[i]; r.o.position.x = mod(r.b + s * r.k, r.s) - r.s / 2; }
      for (i = 0; i < birds.length; i++) { var b = birds[i], u = b.userData, fl = Math.sin(t * u.f + u.ph) * .75; b.children[0].rotation.x = -fl; b.children[1].rotation.x = fl; b.position.y = u.y + Math.sin(t * 1.3 + u.ph) * .12; }
      dome.material.opacity = amt * (.16 + v * .14); dome.scale.y = Math.max(.001, amt); dome.rotation.y += dt * (.04 + v * 1.1);
      mStreak.opacity = Math.min(1, v * 2.2); streaks.visible = v > .01;
      if (streaks.visible) {
        var n = Math.floor(N * Math.min(1, .2 + v * 1.1)); streaks.geometry.setDrawRange(0, n * 2);
        for (i = 0; i < n; i++) {
          var d = sData[i]; d.x += (sv * 1.7 + 2) * d.f * dt; if (d.x > R) { d.x = -R - Math.random(); d.y = .12 + Math.pow(Math.random(), 1.4) * 3.2; d.z = (Math.random() - .5) * 2 * R * .92; }
          var len = .12 + v * v * d.f * 2.6, o = i * 6; sPos[o] = d.x; sPos[o + 1] = d.y; sPos[o + 2] = d.z; sPos[o + 3] = d.x + len; sPos[o + 4] = d.y; sPos[o + 5] = d.z;
        }
        streaks.geometry.attributes.position.needsUpdate = true;
      }
    }
  };
})();
