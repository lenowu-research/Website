/* Draws the public page from content.js. Everything in content.js is treated as text, never as HTML. */
(() => {
  const $ = id => document.getElementById(id);
  const preview = new URLSearchParams(location.search).has('preview') && window.parent !== window;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let files = {};            // preview only: uploads that are not published yet, path -> blob URL

  const esc = s => String(s ?? '').replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Accepts web links, email addresses and files in this site; anything else (javascript: etc.) becomes ''.
  const url = raw => {
    const u = String(raw ?? '').trim();
    if (!u) return '';
    if (files[u]) return files[u];
    if (/^(https?:\/\/|mailto:|tel:|#)/i.test(u)) return u;
    if (/^[^\s@/:]+@[^\s@/:]+\.[^\s@/:]+$/.test(u)) return 'mailto:' + u;
    if (/^[a-z][a-z0-9+.-]*:/i.test(u) || u.startsWith('//')) return '';
    if (/^www\./i.test(u) || /^[a-z0-9-]+(\.[a-z0-9-]+)*\.(com|org|edu|net|io|gov|cn|dev|me)(\/|$)/i.test(u)) return 'https://' + u;
    return u;
  };
  const link = (label, to, cls = '') => {
    const u = url(to);
    if (!u) return esc(label);
    const out = /^https?:/i.test(u) ? ' target="_blank" rel="noopener"' : '';
    return `<a${cls && ` class="${cls}"`} href="${esc(u)}"${out}>${esc(label)}</a>`;
  };

  // Small text format: **bold**, *italic*, [label](link), "- " bullets, blank line for a new paragraph.
  const inline = s => String(s ?? '').split(/(\[[^\]]+\]\([^)\s]+\))/).map(p => {
    const m = p.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
    return m ? link(m[1], m[2]) : esc(p)
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*([^*\n]+)\*/g, '<em>$1</em>');
  }).join('');
  const rich = s => {
    const out = [];
    for (const line of String(s ?? '').split('\n')) {
      const b = line.match(/^\s*[-•]\s+(.*)/), last = out[out.length - 1];
      if (b) last?.ul ? last.ul.push(b[1]) : out.push({ ul: [b[1]] });
      else if (!line.trim()) out.push({});
      else last?.p ? last.p.push(line) : out.push({ p: [line] });
    }
    return out.map(o => o.ul ? `<ul>${o.ul.map(t => `<li>${inline(t)}</li>`).join('')}</ul>`
      : o.p ? `<p>${o.p.map(inline).join('<br>')}</p>` : '').join('');
  };

  const tags = i => i.tags?.length ? `<ul class="tags">${i.tags.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : '';
  const links = i => {
    const l = (i.links || []).filter(x => url(x.url));
    return l.length ? `<p class="links">${l.map(x => link(x.label || x.url, x.url)).join('')}</p>` : '';
  };
  const image = i => url(i.image)
    ? `<img src="${esc(url(i.image))}" alt="${esc(i.imageAlt || i.title || '')}" loading="lazy">` : '';
  const sub = t => t ? `<p class="sub">${inline(t)}</p>` : '';
  const date = i => i.date ? `<span class="date">${esc(i.date)}</span>` : '';
  const head = i => i.title ? `<h3>${esc(i.title)}</h3>` : '';

  const layouts = {
    text: l => l.map(i => `<div class="prose">${image(i)}${head(i)}${rich(i.body)}${links(i)}</div>`).join(''),
    cards: l => `<div class="cards">${l.map(i => `<article class="card">${image(i)}<div>
      <div class="row">${head(i)}${date(i)}</div>${sub(i.subtitle)}${rich(i.body)}${tags(i)}${links(i)}</div></article>`).join('')}</div>`,
    timeline: l => `<ol class="time">${l.map(i => `<li>${date(i) || '<span class="date"></span>'}<div>
      ${head(i)}${sub(i.subtitle)}${rich(i.body)}${image(i)}${tags(i)}${links(i)}</div></li>`).join('')}</ol>`,
    list: l => `<ul class="list">${l.map(i => {
      const to = i.links?.[0]?.url;
      return `<li><span>${to ? link(i.title, to) : inline(i.title)}</span>${date(i)}</li>`;
    }).join('')}</ul>`,
    tags: l => `<dl class="groups">${l.map(i => `<div><dt>${esc(i.title)}</dt><dd>${tags(i)}</dd></div>`).join('')}</dl>`,
    gallery: l => `<div class="gallery">${l.filter(i => url(i.image)).map(i =>
      `<figure>${image(i)}${i.title ? `<figcaption>${esc(i.title)}</figcaption>` : ''}</figure>`).join('')}</div>`,
    publications: l => `<ol class="pubs">${l.map(i => `<li>${head(i)}${sub(i.subtitle)}
      <p class="venue">${i.venue ? `<em>${esc(i.venue)}</em>` : ''}${date(i)}</p>${links(i)}</li>`).join('')}</ol>`,
    cv: (l, s, site) => {
      const f = url(site.profile.cv);
      return f ? `<p class="buttons"><a class="btn" href="${esc(f)}" target="_blank" rel="noopener">Open CV</a>
        <a class="btn quiet" href="${esc(f)}" download>Download PDF</a></p>
        <iframe class="pdf" src="${esc(f)}#view=FitH" title="CV of ${esc(site.profile.name)}" loading="lazy"></iframe>` : '';
    }
  };
  const filled = i => ['title', 'subtitle', 'date', 'body', 'image', 'venue'].some(k => i[k]) || i.tags?.length || i.links?.length;

  function render(site) {
    const p = site.profile, nice = p.shortName || p.name;
    document.title = p.name;
    $('brand').textContent = nice;
    $('copyright').textContent = `© ${new Date().getFullYear()} ${p.name}`;
    $('banner').hidden = !p.showBanner;
    document.body.classList.toggle('plain', !p.showBanner);

    $('profile').innerHTML = `
      ${url(p.photo) ? `<img class="avatar" src="${esc(url(p.photo))}" alt="${esc(p.photoAlt || p.name)}" width="208" height="208">` : ''}
      <div class="who"><h1>${esc(p.name)}</h1><p class="headline">${esc(p.headline)}</p></div>
      <div class="more">
      ${p.motto ? `<p class="motto">“${esc(p.motto)}”</p>` : ''}
      <p class="buttons">${url(p.cv) ? `<a class="btn" href="${esc(url(p.cv))}" target="_blank" rel="noopener">Read my CV</a>` : ''}
      ${p.email ? link('Email me', 'mailto:' + p.email, 'btn quiet') : ''}</p>
      <ul class="facts">
        ${[p.affiliation, p.location].filter(Boolean).map(t => `<li>${esc(t)}</li>`).join('')}
        ${p.email ? `<li>${link(p.email, 'mailto:' + p.email)}</li>` : ''}
        ${(p.links || []).filter(l => url(l.url)).map(l => `<li>${link(l.label || l.url, l.url)}</li>`).join('')}
      </ul></div>`;

    const show = site.sections.map(s => {
      const items = (s.items || []).filter(filled);
      const empty = !items.length && !s.intro && !(s.layout === 'cv' && url(p.cv));
      return { s, items, empty };
    }).filter(x => x.s.visible !== false && (preview || !x.empty));

    $('nav').innerHTML = show.map(({ s }) => `<a href="#${esc(s.id)}">${esc(s.title || 'Untitled')}</a>`).join('');
    $('main').innerHTML = show.map(({ s, items, empty }) => `<section id="${esc(s.id)}">
      <h2>${esc(s.title || 'Untitled')}</h2>${s.intro ? `<div class="intro">${rich(s.intro)}</div>` : ''}
      ${empty ? '<p class="hint">This section is empty. Visitors will not see it until you add something.</p>'
        : (layouts[s.layout] || layouts.text)(items, s, site)}</section>`).join('');
    spy();
    draw();
  }

  // Shown while the owner keeps the site private. The real content is not in the published files then.
  function closed(site) {
    const name = site.profile?.name || '';
    document.title = name;
    document.head.append(Object.assign(document.createElement('meta'), { name: 'robots', content: 'noindex' }));
    document.body.classList.add('closed');
    $('copyright').textContent = `© ${new Date().getFullYear()} ${name}`;
    $('main').innerHTML = `<h1>${esc(name)}</h1><p>This site is private while it is being updated. Please check back soon.</p>`;
    draw();
  }

  /* Highlight the section being read in the top bar */
  let ticking = false;
  function spy() {
    ticking = false;
    const all = [...document.querySelectorAll('main > section')];
    if (!all.length) return;
    const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
    const now = atEnd && scrollY > 0 ? all[all.length - 1]
      : all.filter(s => s.getBoundingClientRect().top < 140).pop() || all[0];
    for (const a of $('nav').children) {
      const on = a.getAttribute('href') === '#' + now.id;
      if (on && !a.hasAttribute('aria-current')) {
        const nav = $('nav');
        nav.scrollTo({ left: a.offsetLeft - nav.offsetLeft - nav.clientWidth / 2 + a.offsetWidth / 2, behavior: calm ? 'auto' : 'smooth' });
      }
      on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
    }
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(spy); } }, { passive: true });

  /* Banner: collagen fibres are wavy at rest and straighten under load */
  const svg = $('tendon'), slider = $('strain');
  function draw() {
    const w = svg.clientWidth, h = svg.clientHeight;
    if (!w || !h) return;
    const s = slider.value / 100, cy = h * .46, N = 19;
    const bone = w * (.77 + .06 * s);
    const mix = (a, b, t) => a + (b - a) * t, smooth = t => (t = Math.min(1, Math.max(0, t)), t * t * (3 - 2 * t));
    const half = x => x < w * .46 ? mix(h * .42, h * .125, smooth(x / (w * .46)))
      : mix(h * .125, h * .21, smooth((x - bone + w * .16) / (w * .16)));
    const wave = Math.max(26, Math.min(46, w / 24)) * (1 + .12 * s);
    const pt = (u, x) => {
      const inTendon = smooth((x - w * .2) / (w * .2)) * (1 - smooth((x - bone + w * .1) / (w * .1)));
      return cy + u * half(x) * (1 - .1 * s) + h * .02 * (1 - s) * inTendon * Math.sin(x / wave * 2 * Math.PI);
    };
    const step = Math.max(5, wave / 8), line = u => {
      let d = '';
      for (let x = -10; x < bone + 30; x += step) d += `${d ? 'L' : 'M'}${x.toFixed(1)} ${pt(u, x).toFixed(1)}`;
      return d;
    };
    const edge = u => line(u).slice(1);
    let back = [];
    for (let x = -10; x < bone + 30; x += step) back.unshift(`${x.toFixed(1)} ${pt(1.04, x).toFixed(1)}`);
    const body = `M${edge(-1.04)}L${back.join('L')}Z`;
    const fibres = Array.from({ length: N }, (_, i) => {
      const u = i / (N - 1) * 2 - 1;
      return `<path d="${line(u)}" stroke="url(#${i % 3 === 1 ? 'fb' : 'fa'})" stroke-width="${(h * .25 / N * (i % 2 ? .5 : .78)).toFixed(1)}"/>`;
    }).join('');
    const r = h * .5, bw = Math.max(w - bone + 40, h * .5);
    const heel = `M${bone} ${cy - r * .5}C${bone + bw * .12} ${cy - r * .86} ${bone + bw * .5} ${cy - r * .72} ${bone + bw} ${cy - r * .78}
      V${cy + r * .56}C${bone + bw * .6} ${cy + r * .5} ${bone + bw * .4} ${cy + r * .7} ${bone + bw * .16} ${cy + r * .62}
      C${bone - bw * .04} ${cy + r * .54} ${bone + bw * .03} ${cy + r * .24} ${bone - bw * .01} ${cy}C${bone - bw * .04} ${cy - r * .24} ${bone - bw * .03} ${cy - r * .38} ${bone} ${cy - r * .5}Z`;
    const grad = (id, a, b, c) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" x2="${w}" y1="0" y2="0">
      <stop offset="0" stop-color="${a}"/><stop offset=".22" stop-color="${b}"/><stop offset=".48" stop-color="${c}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    svg.innerHTML = `<defs>${grad('fa', '#e2606a', '#ee8d8c', '#fff6f1')}${grad('fb', '#c93f50', '#dc6c70', '#f3d3c9')}${grad('fc', '#a8243a', '#b63a4a', '#d9a59c')}
      <linearGradient id="hb" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff3e4"/><stop offset="1" stop-color="#e3c3ab"/></linearGradient></defs>
      <path d="${body}" fill="#3f0713" opacity=".45" transform="translate(0 ${h * .05})"/>
      <path d="${body}" fill="url(#fc)"/><g fill="none" stroke-linecap="round" stroke-linejoin="round">${fibres}</g>
      <path d="${heel}" fill="#3f0713" opacity=".35" transform="translate(-6 ${h * .04})"/><path d="${heel}" fill="url(#hb)"/>
      <g class="lab"><text x="${Math.max(16, w * .05)}" y="${cy + 5}" class="halo">Calf muscle</text>
      <text x="${w * .56}" y="${cy - h * .22}" text-anchor="middle">Achilles tendon</text>
      <text x="${Math.min(w - 40, bone + (w - bone) * .52)}" y="${cy + 5}" text-anchor="middle" class="dark">Heel bone</text></g>`;
    $('strainText').textContent = s < .15 ? 'Stretch the tendon' : s < .75 ? 'Fibres uncurling' : 'Straight fibres carry the load';
  }
  slider.addEventListener('input', draw);
  const resize = new ResizeObserver(draw);
  resize.observe(svg);

  /* Start: the time in the address makes browsers pick up newly published content quickly */
  if (preview) {
    document.documentElement.classList.add('preview');
    addEventListener('message', e => {
      if (e.source !== parent || e.origin !== location.origin) return;
      if (e.data.site) { files = e.data.files || {}; render(e.data.site); }
      if (e.data.goto) {               // not scrollIntoView: that would scroll the edit page as well
        const s = $(e.data.goto);
        scrollTo({ top: s ? s.getBoundingClientRect().top + scrollY - 70 : 0 });
      }
    });
    document.addEventListener('click', e => {
      const a = e.target.closest('a');
      if (a && !a.getAttribute('href').startsWith('#')) e.preventDefault();
      const s = e.target.closest('main > section, #profile');
      if (s && !a) parent.postMessage({ edit: s.id }, location.origin === 'null' ? '*' : location.origin);
    });
    parent.postMessage({ ready: true }, location.origin === 'null' ? '*' : location.origin);
  } else {
    const s = document.createElement('script');
    s.src = 'content.js?t=' + Math.floor(Date.now() / 60000);
    s.onload = () => {
      if (window.SITE.private) return closed(window.SITE);
      render(window.SITE);
      if (location.hash.length > 1) $(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
      if (!calm) {                       // one slow stretch and release on arrival
        const t0 = performance.now();
        let stop = false;
        slider.addEventListener('pointerdown', () => { stop = true; }, { once: true });
        slider.addEventListener('keydown', () => { stop = true; }, { once: true });
        const go = t => {
          const k = Math.min(1, (t - t0) / 2600);
          if (stop) return;
          slider.value = 100 * Math.sin(k * Math.PI) ** 2;
          draw();
          if (k < 1) requestAnimationFrame(go);
        };
        requestAnimationFrame(go);
      }
    };
    s.onerror = () => { $('main').innerHTML = '<p class="hint">The page content could not be loaded. Please refresh.</p>'; };
    document.head.append(s);
  }
})();
