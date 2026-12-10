/* Haalt een modelbestand op en houdt bij hoeveel er al binnen is, zodat het laadscherm een echt percentage kan tonen.
   Staat bovenaan de pagina: het ophalen begint al terwijl de rest van de site nog laadt. */
(function () {
  var cache = {};
  window.BVLoad = function (url, size) {
    if (cache[url]) { if (size) cache[url].size = size; return cache[url]; }
    var r = cache[url] = { url: url, size: size || 0, loaded: 0, done: false, ok: false, cb: null };
    function fin(ok) { r.done = true; r.ok = ok; if (r.cb) r.cb(r); }
    /* reserve: gewoon als script laden (ook bij dubbelklik op index.html, zonder server) */
    function viaTag() { var s = document.createElement('script'); s.src = url; s.onload = function () { fin(true); }; s.onerror = function () { fin(false); }; document.head.appendChild(s); }
    try {
      if (location.protocol === 'file:') { viaTag(); return r; }
      var x = new XMLHttpRequest(); x.open('GET', url);
      x.onprogress = function (e) { r.loaded = e.loaded; if (r.cb) r.cb(r); };
      x.onload = function () { if (x.status >= 200 && x.status < 300 && x.responseText) { try { (0, eval)(x.responseText); fin(true); } catch (err) { viaTag(); } } else viaTag(); };
      x.onerror = viaTag; x.send();
    } catch (err) { viaTag(); }
    return r;
  };
})();
