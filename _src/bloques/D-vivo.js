/* INSERTAR: antes de </body> */
(function(){
  var cvs = [].slice.call(document.querySelectorAll('canvas.bola-viva'));
  if (!cvs.length) return;
  var PI = Math.PI, TAU = PI * 2, S = 200, ROWS = 21;
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* Paleta: oscuro, medio, brillo, oro rosa, luces de pista */
  var DK = [122,62,44], MD = [184,115,51], BR = [246,213,188], RG = [183,110,121], PK = [230,59,122], PU = [161,70,191];

  var fuente = document.createElement('canvas'); fuente.width = fuente.height = S;
  var fx = fuente.getContext('2d'); if (!fx) return;
  var img = fx.createImageData(S, S), D = img.data;
  var cT = Math.cos(-.3), sT = Math.sin(-.3), cB = Math.cos(.24), sB = Math.sin(.24);
  function nrm(v){ var l = Math.hypot(v[0], v[1], v[2]); return [v[0]/l, v[1]/l, v[2]/l]; }
  var L1 = nrm([-.52,-.62,.6]), L2 = nrm([.72,-.12,.68]), L3 = nrm([-.1,.78,.62]);
  function azar(n){ var x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

  var filas = [], total = 0, r, f;
  for (r = 0; r < ROWS; r++){
    var lat = ((r + .5) / ROWS - .5) * PI, cols = Math.max(5, Math.round(ROWS * 2 * Math.cos(lat)));
    filas.push({ cl: Math.cos(lat), sl: Math.sin(lat), cols: cols, base: total });
    total += cols;
  }
  var R = new Float32Array(total), G = new Float32Array(total), B = new Float32Array(total);
  var a1 = new Float32Array(total), a2 = new Float32Array(total), a3 = new Float32Array(total);
  for (f = 0; f < total; f++){ a1[f] = azar(f + 1); a2[f] = azar(f * 2.3 + 7); a3[f] = azar(f * 3.7 + 19); }

  var P = [], x, y;
  for (y = 0; y < S; y++) for (x = 0; x < S; x++){
    var nx = (x + .5) / S * 2 - 1, ny = (y + .5) / S * 2 - 1, q = nx * nx + ny * ny;
    if (q >= 1) continue;
    var nz = Math.sqrt(1 - q), rr = Math.sqrt(q);
    var x1 = nx * cT - ny * sT, y1 = nx * sT + ny * cT;
    var y2 = y1 * cB - nz * sB, z2 = y1 * sB + nz * cB;
    var la = Math.asin(Math.max(-1, Math.min(1, y2))), fr = (la / PI + .5) * ROWS;
    var ri = Math.min(ROWS - 1, Math.floor(fr)), fv = fr - ri;
    P.push({ i: (y * S + x) * 4, f: filas[ri], lon: Math.atan2(x1, z2) / TAU,
      ev: Math.min(1, Math.min(fv, 1 - fv) / .085), sh: .5 + .62 * Math.pow(nz, .75),
      al: Math.min(1, (1 - rr) * S * .5) * 255 });
  }

  function pinta(t){
    var k, c, w, id, l;
    for (k = 0; k < ROWS; k++){
      w = filas[k];
      for (c = 0; c < w.cols; c++){
        id = w.base + c; l = (c + .5) / w.cols * TAU + t;
        var jx = (a1[id] - .5) * .24, jy = (a2[id] - .5) * .24;
        var gx = w.cl * Math.sin(l) + jx, fy0 = w.sl + jy, fz0 = w.cl * Math.cos(l);
        var gy = fy0 * cB + fz0 * sB, gz = -fy0 * sB + fz0 * cB;
        var vx = gx * cT + gy * sT, vy = -gx * sT + gy * cT;
        var d1 = Math.max(0, vx*L1[0] + vy*L1[1] + gz*L1[2]);
        var d2 = Math.max(0, vx*L2[0] + vy*L2[1] + gz*L2[2]);
        var d3 = Math.max(0, vx*L3[0] + vy*L3[1] + gz*L3[2]);
        var s1 = Math.pow(d1, 26) * 1.5, s2 = Math.pow(d2, 34) * 1.05, s3 = Math.pow(d3, 18) * .38;
        var amb = Math.min(1, .12 + a3[id] * a3[id] * .8 + (a1[id] > .86 ? .22 : 0));
        /* base cobre: oscuro -> medio según ambiente; brillo champán por el foco 1; oro rosa por el 2 */
        var rr_ = DK[0] + (MD[0]-DK[0]) * amb + s1 * BR[0] + s2 * RG[0] * 1.2 + s3 * BR[0];
        var gg_ = DK[1] + (MD[1]-DK[1]) * amb + s1 * BR[1] + s2 * RG[1] * 1.2 + s3 * BR[1];
        var bb_ = DK[2] + (MD[2]-DK[2]) * amb + s1 * BR[2] + s2 * RG[2] * 1.2 + s3 * BR[2];
        /* luces de pista: pocas facetas rosa / violeta, solo cuando les pega el foco */
        if (a2[id] > .93){ var m = .35 + s2 * 1.4 + s1 * .5; rr_ = rr_ * .5 + PK[0] * m; gg_ = gg_ * .5 + PK[1] * m; bb_ = bb_ * .5 + PK[2] * m; }
        else if (a1[id] > .955){ var m2 = .3 + s1 * 1.2 + s3; rr_ = rr_ * .5 + PU[0] * m2; gg_ = gg_ * .5 + PU[1] * m2; bb_ = bb_ * .5 + PU[2] * m2; }
        R[id] = rr_; G[id] = gg_; B[id] = bb_;
      }
    }
    var giro = t / TAU, n;
    for (n = 0; n < P.length; n++){
      var p = P[n], h = p.f, u = p.lon - giro;
      u -= Math.floor(u);
      var cc = u * h.cols, ci = Math.floor(cc), fu = cc - ci;
      var eu = Math.min(1, Math.min(fu, 1 - fu) / .075);
      var mi = h.base + (ci >= h.cols ? 0 : ci);
      var g = (.2 + .8 * Math.min(eu, p.ev)) * p.sh, o = p.i;
      D[o] = Math.min(255, R[mi] * g + 6); D[o+1] = Math.min(255, G[mi] * g + 3); D[o+2] = Math.min(255, B[mi] * g + 3);
      D[o+3] = p.al;
    }
    fx.putImageData(img, 0, 0);
  }

  /* Cada canvas.bola-viva se envuelve en un span con sus mismas clases (permite ::before del hilo y destellos) */
  var bolas = cvs.map(function(cv, i){
    var s = parseInt(cv.getAttribute('data-size'), 10) || 120;
    var w = document.createElement('span');
    w.className = cv.className; w.style.setProperty('--s', s + 'px'); w.setAttribute('aria-hidden', 'true');
    cv.className = 'bv-cv'; cv.width = cv.height = S; cv.removeAttribute('data-size');
    cv.parentNode.insertBefore(w, cv); w.appendChild(cv);
    w.insertAdjacentHTML('beforeend', '<i class="bv-flare"></i><i class="bv-flare"></i>');
    var c = cv.getContext('2d');
    if (i % 2) c.setTransform(-1, 0, 0, 1, S, 0);   /* la siguiente gira al lado contrario */
    return { el: cv, ctx: c, ve: false };
  });
  function copia(todas){
    bolas.forEach(function(b){
      if (!todas && !b.ve) return;
      b.ctx.clearRect(0, 0, S, S); b.ctx.drawImage(fuente, 0, 0);
    });
  }
  var th = 1.4, raf = 0, last = 0;
  pinta(th); copia(true);
  if (RM || !('IntersectionObserver' in window)) return;
  function hay(){ return bolas.some(function(b){ return b.ve; }); }
  function loop(now){
    raf = 0;
    if (document.hidden || !hay()) { last = 0; return; }
    var dt = last ? Math.min((now - last) / 1000, .05) : .016; last = now;
    th = (th + .46 * dt) % TAU;
    pinta(th); copia(false);
    raf = requestAnimationFrame(loop);
  }
  function arranca(){ if (!raf && !document.hidden && hay()) raf = requestAnimationFrame(loop); }
  var io = new IntersectionObserver(function(E){
    E.forEach(function(e){ bolas.forEach(function(b){ if (b.el === e.target) b.ve = e.isIntersecting; }); });
    arranca();
  }, { rootMargin: '40px 0px' });
  bolas.forEach(function(b){ io.observe(b.el); });
  document.addEventListener('visibilitychange', arranca);
})();
