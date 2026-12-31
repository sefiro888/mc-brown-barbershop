/* MC Brown Barbershop · comportamiento de la web. Los datos editables están en config.js */
(() => {
  'use strict';
  const C = window.MCB, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], raiz = document.documentElement;
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches, limita = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  /* ---------- Abierto o cerrado, siempre con la hora de Zaragoza ---------- */
  const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'], min = h => { const [a, b] = h.split(':'); return a * 60 + +b; };
  function estado() {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, x.value]));
    const d = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday), m = p.hour * 60 + +p.minute, tramos = C.horario[d];
    const ahora = tramos.find(t => m >= min(t[0]) && m < min(t[1]));
    if (ahora) return { d, m, abierto: true, txt: 'Abierto ahora', det: 'Hasta las ' + ahora[1] };
    const luego = tramos.find(t => m < min(t[0])); if (luego) return { d, abierto: false, txt: 'Cerrado ahora', det: 'Abrimos a las ' + luego[0] };
    for (let i = 1; i < 8; i++) { const n = (d + i) % 7; if (C.horario[n].length) return { d, abierto: false, txt: 'Cerrado ahora', det: `Abrimos ${i === 1 ? 'mañana' : 'el ' + DIAS[n]} a las ${C.horario[n][0][0]}` }; }
  }
  let E;
  function pintaEstado() {
    E = estado();
    $$('.estado').forEach(e => { e.classList.toggle('cerrado', !E.abierto); $('b', e).textContent = E.txt; $('small', e).textContent = E.det; });
    $$('.horas li').forEach(l => l.classList.toggle('hoy', +l.dataset.d === E.d));
    $$('.dia li').forEach(l => l.classList.toggle('ahora', E.abierto && !!l.dataset.de && E.m >= +l.dataset.de && E.m < +l.dataset.a));
    $$('.neon').forEach(n => n.classList.toggle('abre', E.abierto));
    $$('[data-si-abierto]').forEach(x => { x.textContent = E.abierto ? x.dataset.siAbierto : x.dataset.siCerrado; });
    $$('[data-detalle-estado]').forEach(x => { x.textContent = E.det; });
  }
  pintaEstado(); setInterval(pintaEstado, 30000);

  /* ---------- Intro: logo y negro que se abre en dos ---------- */
  const intro = $('.intro');
  if (intro && raiz.classList.contains('con-intro')) {
    let fuera = false;
    const fin = () => { if (fuera) return; fuera = true; try { sessionStorage.mcbIntro = 1; } catch (e) { /* sin almacenamiento */ } intro.classList.add('abre'); raiz.classList.remove('con-intro'); setTimeout(() => intro.remove(), 1150); };
    const arranca = () => { if (arranca.ya) return; arranca.ya = 1; intro.classList.add('anda'); setTimeout(fin, 2050); };
    const logo = $('img', intro); (logo.decode ? logo.decode().catch(() => {}) : Promise.resolve()).then(arranca); setTimeout(arranca, 1200);
    $('button', intro).addEventListener('click', fin); addEventListener('keydown', e => { if (e.key === 'Escape') fin(); }, { once: true });
  }

  /* ---------- Cabecera y menús ---------- */
  const nav = $('.nav'), mega = $('.mega'), bm = $('[data-mega]'), burger = $('.burger'); let y0 = scrollY;
  const abreMega = v => { if (!mega) return; mega.classList.toggle('si', v); bm.setAttribute('aria-expanded', v); if (v) nav.classList.add('fija'); else nav.classList.toggle('fija', scrollY > (innerWidth < 761 ? 4 : 60)); };
  const alBajar = () => { const y = scrollY; nav.classList.toggle('fija', y > (innerWidth < 761 ? 4 : 60) || mega.classList.contains('si')); nav.classList.toggle('fuera', y > y0 + 4 && y > 500 && !mega.classList.contains('si') && !raiz.classList.contains('abierto')); if (Math.abs(y - y0) > 4) y0 = y; };
  addEventListener('scroll', alBajar, { passive: true }); alBajar();
  const raton = matchMedia('(hover:hover) and (min-width:1241px)').matches; let espera, abiertoEn = 0;
  bm.addEventListener('click', () => { const v = mega.classList.contains('si'); if (v && performance.now() - abiertoEn < 500) return; abreMega(!v); });
  if (raton) { const pon = (v, ms) => { clearTimeout(espera); espera = setTimeout(() => { if (v && !mega.classList.contains('si')) abiertoEn = performance.now(); abreMega(v); }, ms); }; bm.addEventListener('pointerenter', () => pon(true, 130)); mega.addEventListener('pointerenter', () => clearTimeout(espera)); mega.addEventListener('pointerleave', () => pon(false, 220)); $$('.menu>a,.marca,.nav .estado,.nav>.nav-redes,.nav-res').forEach(x => x.addEventListener('pointerenter', () => pon(false, 90))); bm.addEventListener('pointerleave', () => { if (mega.classList.contains('si')) pon(false, 260); else clearTimeout(espera); }); }
  document.addEventListener('click', e => { if (!e.target.closest('.mega,[data-mega]')) abreMega(false); });
  burger.addEventListener('click', () => { const v = raiz.classList.toggle('abierto'); burger.setAttribute('aria-expanded', v); burger.setAttribute('aria-label', v ? 'Cerrar menú' : 'Abrir menú'); document.body.style.overflow = v ? 'hidden' : ''; });
  addEventListener('keydown', e => { if (e.key !== 'Escape') return; abreMega(false); if (raiz.classList.contains('abierto')) burger.click(); });

  /* ---------- Apariciones y vídeos que solo trabajan a la vista ---------- */
  const ob = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('vista'); if (e.target.matches('.neon')) e.target.classList.add('encendido'); ob.unobserve(e.target); } }), { threshold: .04, rootMargin: '0px 0px -4% 0px' });
  $$('.ap,.luces,.cielo,.neon').forEach(e => ob.observe(e));
  let pausado = quieto;
  const vo = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting: s }) => { if (s) { if (!v.src && v.dataset.src) v.src = v.dataset.src; if (!pausado) v.play().catch(() => {}); } else v.pause(); }), { rootMargin: '120px' });
  $$('video[data-src]').forEach(v => vo.observe(v));
  const pausa = $('.pausa'); if (pausa) { const p = () => { pausa.classList.toggle('para', pausado); pausa.setAttribute('aria-label', pausado ? 'Reproducir el vídeo' : 'Pausar el vídeo'); }; p(); pausa.addEventListener('click', () => { pausado = !pausado; p(); $$('.portada video').forEach(v => { if (!v.offsetParent) return; pausado ? v.pause() : v.play().catch(() => {}); }); }); }

  /* ---------- Persiana de contacto: sigue el horario y el tirador ---------- */
  $$('[data-persiana]').forEach(z => {
    const es = $('.verja', z), b = $('.tirador', z); let s = 0, meta = 0, raf = 0;
    const paso = () => { s += (meta - s) * .075; if (Math.abs(meta - s) < .002) { s = meta; raf = 0; } es.style.setProperty('--s', s.toFixed(4)); if (raf) raf = requestAnimationFrame(paso); };
    const pon = v => { meta = v; $('span', b).textContent = v > .5 ? 'Bajar la persiana' : 'Levantar la persiana'; b.setAttribute('aria-pressed', v > .5); if (quieto) { s = v; es.style.setProperty('--s', v); } else if (!raf) raf = requestAnimationFrame(paso); };
    b.addEventListener('click', () => pon(meta > .5 ? 0 : 1));
    new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); if (E.abierto) setTimeout(() => pon(1), 500); } }, { threshold: .45 }).observe(es);
  });

  /* ---------- Antes y después ---------- */
  $$('.ad').forEach(a => {
    const r = $('input', a), pon = v => { a.style.setProperty('--x', v + '%'); }; r.addEventListener('input', () => { a.dataset.tocado = 1; pon(r.value); });
    if (!quieto) new IntersectionObserver((e, o) => { if (!e[0].isIntersecting) return; o.disconnect(); const t0 = performance.now(), f = t => { const q = (t - t0) / 1700; if (q > 1 || a.dataset.tocado) { if (!a.dataset.tocado) pon(50); return; } pon(50 + Math.sin(q * Math.PI * 2) * 26 * (1 - q * .4)); requestAnimationFrame(f); }; requestAnimationFrame(f); }, { threshold: .5 }).observe(a);
  });

  /* ---------- Foto que sigue al ratón en la carta ---------- */
  const carta = $('.carta');
  if (carta && matchMedia('(hover:hover) and (min-width:1001px)').matches && !quieto) {
    const s = document.createElement('div'); s.className = 'sigue'; s.innerHTML = '<img alt="">'; document.body.append(s); let x = 0, y = 0, tx = 0, ty = 0, raf = 0;
    const f = () => { x += (tx - x) * .16; y += (ty - y) * .16; s.style.transform = `translate(${x}px,${y}px) rotate(${limita((tx - x) * .04, -7, 7)}deg)`; raf = s.classList.contains('si') ? requestAnimationFrame(f) : 0; };
    $$('.plato', carta).forEach(p => p.addEventListener('pointerenter', () => { s.firstChild.src = p.dataset.foto; }));
    carta.addEventListener('pointermove', e => { const zona = !e.target.closest('.bt'); tx = Math.min(e.clientX + 34, innerWidth - 290); ty = limita(e.clientY - 160, 90, innerHeight - 330); if (!s.classList.contains('si')) { x = tx; y = ty; } s.classList.toggle('si', zona); if (zona && !raf) raf = requestAnimationFrame(f); });
    carta.addEventListener('pointerleave', () => s.classList.remove('si'));
  }

  /* ---------- Pestañas de altura del degradado ---------- */
  $$('.alturas').forEach(z => { const t = $$('[role=tab]', z), im = $$('.fotos img', z), pa = $$('[role=tabpanel]', z); const pon = (i, foco) => { t.forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; pa[k].hidden = k !== i; im[k].classList.toggle('si', k === i); }); if (foco) t[i].focus(); }; t.forEach((b, i) => { b.addEventListener('click', () => pon(i)); b.addEventListener('keydown', e => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); pon((i + d + t.length) % t.length, true); } }); }); });

  /* ---------- Filtros y visor de fotos ---------- */
  const muro = $('.muro'), filtros = $$('.filtros button');
  const filtra = c => { filtros.forEach(b => b.setAttribute('aria-pressed', b.dataset.c === c)); $$('button', muro).forEach(b => { b.hidden = c !== 'todo' && !b.dataset.c.split(' ').includes(c); }); };
  filtros.forEach(b => b.addEventListener('click', () => filtra(b.dataset.c)));
  const irA = () => { const c = location.hash.slice(1); if (muro && filtros.some(b => b.dataset.c === c)) { filtra(c); $('.filtros').scrollIntoView({ block: 'start' }); } }; addEventListener('hashchange', irA); if (location.hash) setTimeout(irA, 60);
  document.addEventListener('click', e => { const a = e.target.closest('.carp-name'); if (!a || !muro) return; const c = a.hash.slice(1); if (c && c === location.hash.slice(1)) { e.preventDefault(); irA(); } });
  let visor, lista = [], n = 0, origen;
  const muestra = i => { n = (i + lista.length) % lista.length; const b = lista[n], im = $('.v img', visor); im.src = b.dataset.g; im.alt = $('img', b).alt; $('.b p', visor).textContent = $('img', b).alt; };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-g]'); if (!b) return; origen = b; lista = $$('[data-g]', b.parentElement).filter(x => !x.hidden);
    if (!visor) { visor = document.createElement('dialog'); visor.className = 'visor'; visor.setAttribute('aria-label', 'Foto ampliada'); visor.innerHTML = '<button class="red x" aria-label="Cerrar">✕</button><div class="v"><img alt=""></div><div class="b"><button class="red" data-m="-1" aria-label="Foto anterior">←</button><p aria-live="polite"></p><button class="red" data-m="1" aria-label="Foto siguiente">→</button></div>'; document.body.append(visor);
      visor.addEventListener('click', ev => { const m = ev.target.closest('[data-m]'); if (m) muestra(n + +m.dataset.m); else if (ev.target.closest('.x') || ev.target.classList.contains('v')) visor.close(); });
      visor.addEventListener('keydown', ev => { if (ev.key === 'ArrowRight') muestra(n + 1); if (ev.key === 'ArrowLeft') muestra(n - 1); }); visor.addEventListener('close', () => origen.focus()); let x0; visor.addEventListener('touchstart', ev => { x0 = ev.touches[0].clientX; }, { passive: true }); visor.addEventListener('touchend', ev => { const d = ev.changedTouches[0].clientX - x0; if (Math.abs(d) > 50) muestra(n + (d < 0 ? 1 : -1)); }); }
    muestra(lista.indexOf(b)); visor.showModal();
  });

  /* ---------- Copiar el usuario de Instagram ---------- */
  $$('[data-copia]').forEach(b => b.addEventListener('click', async () => { const s = $('span', b), t = s.textContent; try { await navigator.clipboard.writeText(b.dataset.copia); s.textContent = 'Copiado'; } catch (e) { s.textContent = b.dataset.copia; } setTimeout(() => { s.textContent = t; }, 2200); }));

  /* ---------- Reservas: agenda real de Booksy, directa al servicio, dentro de la web ----------
     Es el widget oficial (el único que Booksy permite incrustar) con el servicio ya elegido: se abre en día y hora. */
  const BK = 'https://booksy.com'; let res, uid = '', actual = '', reloj, lista2 = false;
  const url = (v, u) => `${BK}/widget-2021/index.html?id=${C.booksy}&businessId=&appointmentUid=&lang=es&country=es&mode=inline&theme=default&variantId=${v}&uniqueId=${u}`;
  const ficha = v => `${C.ficha}?do=open-widget&variantId=${v}`;
  function crea() {
    res = document.createElement('dialog'); res.className = 'res'; res.tabIndex = -1; res.setAttribute('aria-label', 'Reservar cita');
    res.innerHTML = `<div class="lado"><img class="fondo" alt=""><button class="elige" type="button" aria-expanded="false" aria-controls="res-op"><img alt=""><span><b></b><small></small></span><em>Cambiar</em></button><div class="op" id="res-op"><h2>¿Qué te hacemos?</h2>${C.servicios.map(s => `<button type="button" data-v="${s.v}" aria-pressed="false"><img src="${s.f}" alt="" loading="lazy"><span><b>${s.n}</b><small>${s.r}</small></span><strong>${s.p} €<small>${s.d} min</small></strong></button>`).join('')}<p class="otra"><b>¿Degradado?</b> Elige «Corte de pelo».<br><b>¿Diseño, mechas o color?</b> <a href="https://wa.me/34683284936?text=${encodeURIComponent('Hola MC Brown, quería preguntaros el precio de un diseño o color')}" target="_blank" rel="noopener">Pide precio por WhatsApp</a></p></div></div>
<div class="marco"><div class="telon"><div class="verja"><picture><source media="(max-width:760px)" srcset="assets/img/verja-movil.webp"><img src="assets/img/verja.webp" alt=""></picture><div class="aviso"><p role="status"><span class="tubo"><img class="gira" src="assets/img/poste.webp" alt=""><img class="quieto" src="assets/img/poste-parado.webp" alt=""></span><span class="t">Abriendo la agenda</span></p><a class="en" hidden target="_blank" rel="noopener">Abrir la agenda en otra pestaña</a></div><i class="zocalo"></i></div></div></div><button class="cerrar" aria-label="Cerrar la reserva">✕</button>`;
    document.body.append(res);
    $('.cerrar', res).addEventListener('click', () => res.close()); res.addEventListener('click', e => { if (e.target === res) res.close(); }); res.addEventListener('close', () => { document.body.style.overflow = ''; });
    $('.elige', res).addEventListener('click', () => lista3(!res.classList.contains('lista'))); $$('.op button', res).forEach(b => b.addEventListener('click', () => { carga(b.dataset.v); lista3(false); $('.elige', res).focus({ preventScroll: true }); })); res.addEventListener('cancel', e => { if (res.classList.contains('lista') && actual && movil()) { e.preventDefault(); lista3(false); } }); $('.marco', res).addEventListener('scroll', avisa, { passive: true }); addEventListener('resize', avisa);
  }
  const movil = () => matchMedia('(max-width:760px)').matches;
  /* En el móvil la lista de servicios tapa la agenda; en ordenador está siempre a la izquierda */
  function lista3(v) { res.classList.toggle('lista', v); $('.elige', res).setAttribute('aria-expanded', v); $('.elige em', res).textContent = v ? 'Volver' : 'Cambiar'; }
  /* «Reservar» sin servicio concreto: primero se pregunta qué se quiere */
  function pregunta() { if (!res) crea(); clearTimeout(reloj); actual = ''; uid = ''; $$('iframe,.noche', res).forEach(x => x.remove()); $('.telon', res).classList.remove('arriba'); $('.telon a', res).hidden = true; $('.telon .t', res).textContent = 'Elige un servicio'; res.classList.add('sin'); $('.fondo', res).src = 'assets/img/sillones-s.webp'; $$('.op button', res).forEach(b => b.setAttribute('aria-pressed', false)); lista3(true); }
  function avisa() { const f = $('iframe', res); if (f) f.contentWindow.postMessage({ uniqueId: uid, name: 'scroll', data: { container: f.getBoundingClientRect().toJSON(), window: { width: innerWidth, height: innerHeight } } }, BK); }
  function carga(v) {
    v = String(v); if (!res) crea(); const s = C.servicios.find(x => x.v === v) || C.servicios[0]; res.classList.remove('sin'); $('.elige b', res).textContent = s.n; $('.elige small', res).textContent = `${s.p} € · ${s.d} min`; $('.fondo', res).src = $('.elige img', res).src = s.f; $$('.op button', res).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === s.v));
    if (actual === s.v && $('iframe', res)) return; actual = s.v; lista2 = false; const m = $('.marco', res), t = $('.telon', res), a = $('a', t); $$('iframe,.noche', m).forEach(x => x.remove()); t.classList.remove('arriba'); a.hidden = true; a.href = ficha(s.v); $('.t', t).textContent = 'Abriendo la agenda';
    uid = 'mcb' + Math.random().toString(36).slice(2, 9); const f = document.createElement('iframe'); f.title = 'Agenda de MC Brown: elige día y hora'; f.allow = 'payment'; f.src = url(s.v, uid); m.prepend(f); const n2 = document.createElement('div'); n2.className = 'noche'; f.after(n2); m.scrollTop = 0;
    clearTimeout(reloj); reloj = setTimeout(() => { if (!lista2) { $('.t', t).textContent = 'La agenda está tardando más de lo normal'; a.hidden = false; } }, 12000);
  }
  addEventListener('message', e => {
    if (e.origin !== BK || !e.data || e.data.uniqueId !== uid || !e.data.events) return; const v = e.data.events, f = $('iframe', res);
    if (v.resize && v.resize.height) { const h = Math.max(v.resize.height, $('.marco', res).clientHeight); f.style.height = h + 'px'; res.style.setProperty('--hi', h + 'px'); if (v.resize.height > 520 && !lista2) { lista2 = true; clearTimeout(reloj); setTimeout(() => $('.telon', res).classList.add('arriba'), 1300); } setTimeout(avisa, 80); }
    if (v.close) res.close();
    if (v.goToUrl && /^https:\/\/([\w-]+\.)*booksy\.com\//.test(v.goToUrl.url)) open(v.goToUrl.url, '_blank', 'noopener');
    if (v.sendPost && /^https:\/\//.test(v.sendPost.action)) { const q = document.createElement('form'); q.method = 'post'; q.action = v.sendPost.action; q.target = '_blank'; for (const [k, x] of Object.entries(v.sendPost.data || {})) { const i = document.createElement('input'); i.type = 'hidden'; i.name = k; i.value = x; q.append(i); } document.body.append(q); q.submit(); q.remove(); }
  });
  /* En cuanto se apunta al botón, la agenda empieza a cargarse: al pulsar ya está casi lista */
  const prepara = e => { const b = e.target.closest && e.target.closest('[data-reserva]'); if (b && b.dataset.reserva && !(res && res.open)) carga(b.dataset.reserva); };
  document.addEventListener('pointerover', e => { if (e.pointerType === 'mouse') prepara(e); }); document.addEventListener('touchstart', prepara, { passive: true }); document.addEventListener('focusin', prepara);
  const abre = v => { if (v) { carga(v); lista3(false); } else pregunta(); if (!res.open) { res.showModal(); res.focus(); } document.body.style.overflow = 'hidden'; if (raiz.classList.contains('abierto')) { raiz.classList.remove('abierto'); burger.setAttribute('aria-expanded', false); } setTimeout(avisa, 100); };
  document.addEventListener('click', e => { const b = e.target.closest('[data-reserva]'); if (!b || e.ctrlKey || e.metaKey || e.button) return; e.preventDefault(); abre(b.dataset.reserva); });
  const pide = new URLSearchParams(location.search).get('servicio'); if (pide) { const s = C.servicios.find(x => x.k === pide); if (s) abre(s.v); }
})();
