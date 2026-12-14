/* Portofolio — Vanilla JS. Semua fitur berjalan tanpa library. */
(() => {
  const d = document, root = d.documentElement;
  const $ = (s, c = d) => c.querySelector(s), $$ = (s, c = d) => [...c.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const MAIL = 'naook1nssv@gmail.com';

  /* Masuk halaman: kelas "ready" memulai animasi teks judul */
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('ready')));

  /* Fallback transisi halaman untuk browser tanpa cross-document View Transitions */
  if (!root.classList.contains('vt') && !RM) {
    d.addEventListener('click', e => {
      const a = e.target.closest('a[href]');
      if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || a.target || a.hasAttribute('download')) return;
      const u = new URL(a.href, location.href);
      if (u.origin !== location.origin || (u.pathname === location.pathname && u.hash)) return;
      e.preventDefault(); root.classList.add('leaving');
      setTimeout(() => (location.href = a.href), 300);
    });
    addEventListener('pageshow', e => e.persisted && root.classList.remove('leaving'));
  }

  /* Header: bayangan saat scroll + menu hamburger */
  const top = $('.top'), burger = $('.burger'), nav = $('#nav');
  const setMenu = o => { top.classList.toggle('open', o); burger.setAttribute('aria-expanded', o); root.style.overflow = o ? 'hidden' : ''; };
  burger.addEventListener('click', () => setMenu(!top.classList.contains('open')));
  nav.addEventListener('click', e => e.target.closest('a') && setMenu(false));
  addEventListener('keydown', e => e.key === 'Escape' && top.classList.contains('open') && setMenu(false));
  matchMedia('(min-width:861px)').addEventListener('change', e => e.matches && setMenu(false));

  /* Reveal saat masuk viewport */
  const io = new IntersectionObserver(es => es.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
  }), { threshold: .12, rootMargin: '0px 0px -5% 0px' });
  $$('.rv,[data-io]').forEach(el => io.observe(el));

  /* Satu loop scroll: header, tombol atas, parallax (hanya transform) */
  const toTop = $('.totop'), px = $$('[data-speed]');
  let tick = false;
  const frame = () => {
    const y = scrollY;
    top.classList.toggle('solid', y > 20);
    toTop.classList.toggle('show', y > 700);
    if (!RM) px.forEach(el => (el.style.translate = '0 ' + y * el.dataset.speed + 'px'));
    tick = false;
  };
  addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(frame); } }, { passive: true });
  frame();
  toTop.addEventListener('click', () => scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' }));

  /* Animasi mengetik */
  $$('[data-type]').forEach(el => {
    const words = JSON.parse(el.dataset.type);
    if (RM) return;
    let w = 0, c = 0, del = false;
    (function step() {
      const t = words[w];
      el.textContent = t.slice(0, c);
      if (!del && c === t.length) { del = true; return setTimeout(step, 1800); }
      if (del && c === 0) { del = false; w = (w + 1) % words.length; return setTimeout(step, 350); }
      c += del ? -1 : 1; setTimeout(step, del ? 28 : 64);
    })();
  });

  /* Kursor kustom (hanya perangkat dengan mouse). rAF berhenti saat kursor diam */
  if (!RM && matchMedia('(hover:hover) and (pointer:fine)').matches) {
    const cur = $('.cur'); let tx = 0, ty = 0, x = 0, y = 0, run = false;
    const loop = () => {
      x += (tx - x) * .2; y += (ty - y) * .2;
      cur.style.transform = `translate3d(${x}px,${y}px,0)`;
      Math.abs(tx - x) > .1 || Math.abs(ty - y) > .1 ? requestAnimationFrame(loop) : (run = false);
    };
    addEventListener('pointermove', e => {
      tx = e.clientX; ty = e.clientY;
      if (!cur.classList.contains('on')) { x = tx; y = ty; cur.classList.add('on'); }
      if (!run) { run = true; requestAnimationFrame(loop); }
    }, { passive: true });
    d.addEventListener('pointerover', e => cur.classList.toggle('hot', !!e.target.closest('a,button,[data-open],input,textarea')));
    d.addEventListener('pointerdown', () => cur.classList.add('down'));
    d.addEventListener('pointerup', () => cur.classList.remove('down'));
    root.addEventListener('pointerleave', () => cur.classList.remove('on'));
  }

  /* Tab kategori skill */
  const tabs = $$('.tab');
  if (tabs.length) {
    const show = t => {
      tabs.forEach(b => {
        const on = b === t, p = d.getElementById(b.getAttribute('aria-controls'));
        b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1;
        if (on) { p.hidden = false; io.observe(p); } else { p.hidden = true; p.classList.remove('in'); io.unobserve(p); }
      });
    };
    tabs.forEach((b, i) => {
      b.addEventListener('click', () => show(b));
      b.addEventListener('keydown', e => {
        const k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (!k) return; e.preventDefault();
        const n = tabs[(i + k + tabs.length) % tabs.length]; n.focus(); show(n);
      });
    });
  }

  /* Filter proyek */
  const chips = $$('.chip'), cards = $$('.pc');
  chips.forEach(ch => ch.addEventListener('click', () => {
    chips.forEach(c => c.setAttribute('aria-pressed', c === ch));
    cards.forEach(c => {
      const ok = ch.dataset.f === 'all' || c.dataset.cat.split(' ').includes(ch.dataset.f);
      clearTimeout(c._t);
      if (ok) { c.hidden = false; requestAnimationFrame(() => c.classList.remove('out')); }
      else { c.classList.add('out'); c._t = setTimeout(() => (c.hidden = true), 380); }
    });
  }));

  /* Modal detail (proyek) dan pratinjau gambar (sertifikat) */
  const dlg = $('dialog');
  if (dlg) {
    const mk = (tag, cls, txt) => { const e = d.createElement(tag); if (cls) e.className = cls; e.textContent = txt; return e; };
    const close = () => {
      dlg.classList.add('closing');
      setTimeout(() => { dlg.close(); dlg.classList.remove('closing'); root.style.overflow = ''; }, RM ? 0 : 220);
    };
    $$('[data-open]').forEach(el => el.addEventListener('click', () => {
      const s = el.dataset;
      $('.slot', dlg).replaceChildren($('.art', el).cloneNode(true));
      $('h2', dlg).textContent = s.title; $('.txt', dlg).textContent = s.text || '';
      $('.tags', dlg).replaceChildren(...(s.tags || '').split(',').filter(Boolean).map(t => mk('span', 'tag', t.trim())));
      const ul = $('ul', dlg); ul.replaceChildren(...(s.points || '').split('|').filter(Boolean).map(t => mk('li', '', t)));
      ul.hidden = !s.points; $('.lk', dlg).hidden = !s.link;
      root.style.overflow = 'hidden'; dlg.showModal();
    }));
    $('.x', dlg).addEventListener('click', close);
    dlg.addEventListener('click', e => e.target === dlg && close());
    dlg.addEventListener('cancel', e => { e.preventDefault(); close(); });
  }

  /* Salin email */
  $$('[data-copy]').forEach(b => b.addEventListener('click', async () => {
    const old = b.textContent;
    try { await navigator.clipboard.writeText(MAIL); }
    catch { const t = d.createElement('textarea'); t.value = MAIL; d.body.appendChild(t); t.select(); d.execCommand('copy'); t.remove(); }
    b.textContent = 'Tersalin'; setTimeout(() => (b.textContent = old), 1800);
  }));

  /* Form kontak: validasi, lalu membuka aplikasi email (tidak ada backend) */
  const f = $('#cf');
  if (f) {
    const st = $('.status', f);
    const rules = {
      name: v => v.trim().length >= 2 || 'Tulis namamu, minimal 2 huruf.',
      email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) || 'Masukkan alamat email yang valid.',
      subject: v => v.trim().length >= 3 || 'Tulis subjek singkat, minimal 3 huruf.',
      message: v => v.trim().length >= 10 || 'Pesan minimal 10 karakter.'
    };
    const check = el => {
      const r = rules[el.name](el.value), ok = r === true, box = el.closest('.fld');
      box.classList.toggle('bad', !ok); $('.err', box).textContent = ok ? '' : r; el.setAttribute('aria-invalid', !ok);
      return ok;
    };
    f.addEventListener('input', e => e.target.closest('.fld.bad') && check(e.target));
    f.addEventListener('focusout', e => e.target.name && e.target.value && check(e.target));
    f.addEventListener('submit', e => {
      e.preventDefault();
      const bad = [...f.elements].filter(el => el.name && !check(el));
      if (bad.length) { bad[0].focus(); st.textContent = 'Periksa kolom yang ditandai.'; return; }
      const v = Object.fromEntries(new FormData(f));
      location.href = `mailto:${MAIL}?subject=${encodeURIComponent(v.subject)}&body=${encodeURIComponent(`${v.message}\n\nDari: ${v.name} (${v.email})`)}`;
      st.textContent = 'Aplikasi emailmu akan terbuka dengan pesan ini. Tekan kirim di sana.';
    });
  }

  /* Kartu ID: simulasi tali (Verlet). Tali lentur, kartu berayun sendiri dan bisa ditarik lalu dilempar */
  const lan = $('.lanyard');
  if (lan) {
    const box = lan.parentElement, clip = $('.clip', lan), card = $('.idc', lan), strap = $('.strap', lan);
    const N = 10, H = 1 / 120, G = 2200, TOP = Math.max(20, parseFloat(getComputedStyle($('main')).paddingTop) - $('.top').offsetHeight);
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

    const NS = 'http://www.w3.org/2000/svg';
    const el = (tag, attr) => { const e = d.createElementNS(NS, tag); for (const k in attr) e.setAttribute(k, attr[k]); return e; };
    const svg = el('svg', { class: 'rope', 'aria-hidden': 'true', width: 1, height: 1 });
    const paths = ['rope-edge', 'rope-body', 'rope-shine'].map(c => el('path', { class: c }));
    paths[0].id = 'rope-path';
    const text = el('text', { dy: '.35em' });
    const tp = el('textPath', { href: '#rope-path', startOffset: '62%', 'text-anchor': 'middle' });
    text.append(tp); svg.append(...paths, text); lan.prepend(svg);
    lan.classList.add('live');

    let P = [], J, C, seg, len, arm, cx, ay, th = 0, tw = 0, twv = 0, grab = null, run = false, vis = true, last = 0, acc = 0, time = 0;
    const pt = (x, y, w) => ({ x, y, px: x, py: y, w });

    const build = intro => {
      cx = lan.offsetWidth / 2; ay = -TOP;
      len = clip.offsetTop + TOP; seg = len / N;
      arm = card.offsetTop + card.offsetHeight * .5 - clip.offsetTop;
      const a = intro && !RM ? .55 : 0, sx = Math.sin(a), sy = Math.cos(a);
      P = Array.from({ length: N + 1 }, (_, i) => pt(cx + sx * seg * i, ay + sy * seg * i, i === 0 ? 0 : i === N ? .25 : 1));
      J = P[N]; C = pt(J.x + sx * arm * .4, J.y + Math.sqrt(1 - (sx * .4) ** 2) * arm, .08);
      /* nama lengkap diperkecil agar muat; disingkat hanya kalau talinya terlalu pendek */
      text.style.fontSize = '10px'; tp.textContent = strap.textContent.trim();
      let fs = Math.min(10, 10 * (len - 28) / (text.getComputedTextLength() || 1));
      if (fs < 7) { tp.textContent = 'M.S. RIFKI'; fs = 10; }
      text.style.fontSize = fs + 'px';
      tp.setAttribute('startOffset', '54%');
      card.style.transformOrigin = `${cx - card.offsetLeft}px ${clip.offsetTop - card.offsetTop}px`;
      clip.style.transformOrigin = '50% 0';
    };

    const link = (a, b, rest, k = 1) => {
      const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1, w = a.w + b.w;
      if (!w) return;
      const f = (l - rest) / l / w * k;
      a.x += dx * f * a.w; a.y += dy * f * a.w; b.x -= dx * f * b.w; b.y -= dy * f * b.w;
    };

    const step = () => {
      time += H;
      const wind = RM ? 0 : (Math.sin(time * 1.3) + Math.sin(time * 2.9) * .5) * 14;
      const damp = RM ? .97 : .9945;
      for (const p of [...P, C]) {
        if (!p.w) continue;
        const vx = (p.x - p.px) * damp, vy = (p.y - p.py) * damp;
        p.px = p.x; p.py = p.y;
        p.x += vx + (p === C ? wind * H * H : 0); p.y += vy + G * H * H;
      }
      for (let n = 0; n < 16; n++) {
        if (grab) {
          /* titik yang dipegang mengikuti pointer */
          const dx = C.x - J.x, dy = C.y - J.y, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l;
          const t = grab.ly / arm, s = .35 / ((1 - t) ** 2 + t * t);
          const ex = grab.x - (J.x + dx * t + uy * grab.lx), ey = grab.y - (J.y + dy * t - ux * grab.lx);
          J.x += ex * (1 - t) * s; J.y += ey * (1 - t) * s; C.x += ex * t * s; C.y += ey * t * s;
        }
        for (let i = 0; i < N; i++) link(P[i], P[i + 1], seg);
        for (let i = 0; i < N - 1; i++) link(P[i], P[i + 2], seg * 2, .14); /* sedikit kaku seperti pita */
        link(J, C, arm);
        /* tali hanya boleh melar sedikit */
        for (let i = 1; i <= N; i++) {
          const p = P[i], dx = p.x - cx, dy = p.y - ay, l = Math.hypot(dx, dy), max = seg * i * 1.07;
          if (l > max) { p.x = cx + dx * max / l; p.y = ay + dy * max / l; }
        }
      }
      /* puntiran 3D: pegas yang mengikuti kecepatan samping */
      const target = RM ? 0 : clamp((C.x - C.px) / H * .06, -30, 30);
      twv += ((target - tw) * 40 - twv * 3.2) * H; tw += twv * H;
    };

    const draw = () => {
      th = Math.atan2(J.x - C.x, C.y - J.y);
      let s = `M${P[0].x} ${P[0].y}`;
      for (let i = 1; i < N; i++) s += ` Q${P[i].x} ${P[i].y} ${(P[i].x + P[i + 1].x) / 2} ${(P[i].y + P[i + 1].y) / 2}`;
      s += ` L${J.x} ${J.y + 3}`;
      paths.forEach(p => p.setAttribute('d', s));
      const move = `translate3d(${J.x - cx}px,${J.y - clip.offsetTop}px,0) perspective(900px) rotate(${th}rad)`;
      clip.style.transform = `${move} rotateY(${tw * .5}deg)`;
      card.style.transform = `${move} rotateY(${tw}deg)`;
      card.style.setProperty('--gl', `${50 + tw * 2.4 + th * 60}%`);
    };

    const loop = now => {
      if (!run) return;
      acc += Math.min((now - last) / 1000, .05); last = now;
      while (acc >= H) { step(); acc -= H; }
      draw(); requestAnimationFrame(loop);
    };
    const go = () => { if (!run && vis) { run = true; last = performance.now(); requestAnimationFrame(loop); } };

    const local = e => { const r = lan.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    lan.addEventListener('dragstart', e => e.preventDefault());
    lan.addEventListener('pointerdown', e => {
      if (e.button) return;
      const m = local(e), dx = m.x - J.x, dy = m.y - J.y, c = Math.cos(th), s = Math.sin(th);
      grab = { x: m.x, y: m.y, lx: dx * c + dy * s, ly: -dx * s + dy * c };
      lan.classList.add('drag'); lan.setPointerCapture(e.pointerId); go();
    });
    let prevX = null;
    lan.addEventListener('pointermove', e => {
      const m = local(e);
      if (grab) { grab.x = m.x; grab.y = m.y; }
      else if (!RM && e.pointerType === 'mouse' && prevX !== null) C.px -= clamp(m.x - prevX, -30, 30) * .012; /* senggolan halus */
      prevX = m.x;
    });
    lan.addEventListener('pointerleave', () => (prevX = null));
    const up = () => {
      if (!grab) return;
      grab = null; lan.classList.remove('drag');
      /* batasi kecepatan lemparan */
      for (const p of [...P, C]) { p.px = p.x - clamp(p.x - p.px, -14, 14); p.py = p.y - clamp(p.y - p.py, -14, 14); }
    };
    lan.addEventListener('pointerup', up); lan.addEventListener('pointercancel', up);

    build(true); draw();
    let size = `${lan.offsetWidth}x${lan.offsetHeight}`;
    new ResizeObserver(() => {
      const s = `${lan.offsetWidth}x${lan.offsetHeight}`;
      if (s !== size) { size = s; build(false); draw(); }
    }).observe(lan);
    new IntersectionObserver(es => { vis = es[0].isIntersecting; vis ? go() : (run = false); }).observe(box);
  }
})();
