/* The edit portal. Changes stay in this browser until "Publish" saves them to GitHub as one commit.
   While the site is private, the content is kept on the "draft" branch and main only holds a stub, so the
   public address serves neither the text nor the files. */
(() => {
  const $ = id => document.getElementById(id);
  const REPO = 'lenowu-research/Website', FILE = 'content.js', API = 'https://api.github.com/repos/' + REPO;
  const DRAFT = 'site-draft-v1', TOKEN = 'site-token-v1';
  const clone = o => JSON.parse(JSON.stringify(o)), same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const pack = site => 'window.SITE = ' + JSON.stringify(site, null, 2) + ';\n';
  const unpack = text => JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1));

  const KINDS = {
    text: ['Text', 'Paragraphs, with a photo if you like', ['title', 'body', 'image', 'links']],
    cards: ['Cards', 'Projects, hobbies, anything with a short summary', ['title', 'subtitle', 'date', 'body', 'tags', 'links', 'image']],
    timeline: ['Timeline', 'Jobs, degrees, trips, in date order', ['title', 'subtitle', 'date', 'body', 'tags', 'links', 'image']],
    list: ['List', 'One line each: awards, talks, news', ['title', 'date', 'links']],
    gallery: ['Photo gallery', 'A grid of photos with captions', ['image', 'title']],
    tags: ['Tags', 'Groups of short words, like skills', ['title', 'tags']],
    publications: ['Publications', 'Papers with authors, venue and link', ['title', 'subtitle', 'venue', 'date', 'links']],
    cv: ['CV', 'Shows your CV file with a download button', []]
  };
  const NAMES = {
    title: 'Title', subtitle: 'Line under the title', date: 'Date', body: 'Text', venue: 'Journal or conference'
  };

  let site, base, files = {}, current = 'profile', past = [], future = [], busy = false, isPublic = true, openItems = new Set([0]);
  let token = sessionStorage.getItem(TOKEN) || localStorage.getItem(TOKEN) || '';

  /* ---------- Uploaded files wait in IndexedDB (localStorage is too small for photos) ---------- */
  const db = (mode, run) => new Promise((ok, no) => {
    const o = indexedDB.open('site-files', 1);
    o.onupgradeneeded = () => o.result.createObjectStore('f');
    o.onerror = () => no(o.error);
    o.onsuccess = () => {
      const t = o.result.transaction('f', mode), r = run(t.objectStore('f'));
      t.oncomplete = () => { ok(r?.result); o.result.close(); };
      t.onerror = t.onabort = () => { no(t.error); o.result.close(); };
    };
  });
  const addFile = async (path, blob) => {
    files[path] = { blob, url: URL.createObjectURL(blob) };
    try { await db('readwrite', s => s.put(blob, path)); }
    catch { say('This browser could not store the file. Publish before you close this page.', true); }
  };
  const loadFiles = async () => {
    try {
      const keys = await db('readonly', s => s.getAllKeys()), blobs = await db('readonly', s => s.getAll());
      keys.forEach((k, i) => { files[k] = { blob: blobs[i], url: URL.createObjectURL(blobs[i]) }; });
    } catch { /* private window: uploads just do not survive a reload */ }
  };
  const clearFiles = () => { files = {}; return db('readwrite', s => s.clear()).catch(() => {}); };
  // Every file in this repository that the content points to
  const refs = s => [...new Set((JSON.stringify(s).match(/"assets\/[^"\\]+"/g) || []).map(t => t.slice(1, -1)))];

  /* ---------- State ---------- */
  const say = (t, bad) => { $('status').textContent = t; $('status').classList.toggle('bad', !!bad); };
  const dirty = () => !same(site, base);
  function refresh() {
    if (!site) return;
    const d = dirty();
    $('state').textContent = isPublic ? 'Public' : 'Private';
    $('state').classList.toggle('public', isPublic);
    $('visibility').hidden = false; $('visibility').disabled = busy;
    $('visibility').textContent = isPublic ? 'Make private' : 'Make public';
    $('publish').textContent = isPublic ? 'Publish' : 'Save';
    $('publish').disabled = $('discard').disabled = !d || busy;
    $('undo').disabled = !past.length || busy; $('redo').disabled = !future.length || busy;
    $('account').textContent = token ? 'Disconnect GitHub' : 'Connect GitHub';
    if (d) {
      try { localStorage.setItem(DRAFT, JSON.stringify({ site, base })); say(isPublic ? 'Draft saved in this browser. Not public yet.' : 'Not saved to GitHub yet. Kept in this browser.'); }
      catch { say('This browser could not save the draft. Publish before you close this page.', true); }
    } else { localStorage.removeItem(DRAFT); say(isPublic ? 'No unpublished changes.' : 'All changes saved. Not on your public site.'); }
    preview();
  }
  function preview(goto) {
    const urls = Object.fromEntries(Object.entries(files).map(([k, f]) => [k, f.url]));
    $('view').contentWindow?.postMessage({ site, files: urls, goto }, location.origin === 'null' ? '*' : location.origin);
  }
  let typing = 0;
  // Wrap every change: typing within a second and a half counts as one undo step.
  function change(fn, isTyping) {
    const now = Date.now();
    if (!isTyping || now - typing > 1500) { past.push(JSON.stringify(site)); if (past.length > 100) past.shift(); }
    typing = isTyping ? now : 0;
    future = [];
    fn();
    refresh();
  }
  const edit = fn => { change(fn); draw(); };
  function step(from, to) {
    if (!from.length || busy) return;
    to.push(JSON.stringify(site)); site = JSON.parse(from.pop()); typing = 0;
    refresh(); draw();
  }

  /* ---------- Small DOM helpers ---------- */
  function el(tag, props = {}, ...kids) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) k.startsWith('on') || k in e ? e[k] = v : e.setAttribute(k, v);
    e.append(...kids.filter(k => k != null && k !== false));
    return e;
  }
  const btn = (text, onclick, props = {}) => el('button', { type: 'button', textContent: text, onclick, ...props });
  let uid = 0;
  function field(label, obj, key, { area, note, placeholder = '', after } = {}) {
    const id = 'f' + ++uid;
    const input = el(area ? 'textarea' : 'input', { id, value: obj[key] ?? '', placeholder });
    if (area) input.rows = area;
    input.oninput = () => { change(() => { obj[key] = input.value; }, true); after?.(input.value); };
    return el('div', {}, el('label', { htmlFor: id, textContent: label }), area ? format(input) : null, input,
      note && el('p', { className: 'note', textContent: note }));
  }
  function format(t) {
    const put = (a, b, sample) => {
      const { selectionStart: s, selectionEnd: e, value: v } = t, mid = v.slice(s, e) || sample;
      t.setRangeText(a + mid + b, s, e, 'end');
      t.setSelectionRange(s + a.length, s + a.length + mid.length);
      t.focus(); t.oninput();
    };
    const bullets = () => {
      const v = t.value, s = v.lastIndexOf('\n', t.selectionStart - 1) + 1, e = Math.max(t.selectionEnd, s);
      t.setRangeText(v.slice(s, e).split('\n').map(l => '- ' + l).join('\n'), s, e, 'end');
      t.focus(); t.oninput();
    };
    return el('div', { className: 'fmt' }, btn('Bold', () => put('**', '**', 'bold text')),
      btn('Bullets', bullets), btn('Link', () => put('[', '](https://)', 'link text')));
  }
  function tagField(obj) {
    const id = 'f' + ++uid, input = el('input', { id, value: (obj.tags || []).join(', ') });
    input.oninput = () => change(() => { obj.tags = input.value.split(/[,，]/).map(t => t.trim()).filter(Boolean); }, true);
    // A tag that itself contains a comma must survive untouched, so this only rewrites tags when you type here.
    return el('div', {}, el('label', { htmlFor: id, textContent: 'Tags' }), input,
      el('p', { className: 'note', textContent: 'Separate tags with commas.' }));
  }
  function linkField(obj, max = 9) {
    const box = el('div', {}, el('span', { className: 'lab', textContent: max === 1 ? 'Link' : 'Links' }));
    (obj.links || []).forEach((l, n) => {
      const a = el('input', { value: l.label || '', placeholder: 'Name', 'aria-label': 'Link name' });
      const b = el('input', { value: l.url || '', placeholder: 'https://', 'aria-label': 'Link address', inputMode: 'url' });
      a.oninput = () => change(() => { l.label = a.value; }, true);
      b.oninput = () => change(() => { l.url = b.value.trim(); }, true);
      box.append(el('div', { className: 'pair' }, a, b, btn('Remove', () => edit(() => obj.links.splice(n, 1)))));
    });
    if ((obj.links || []).length < max) box.append(btn('Add link', () => edit(() => (obj.links ||= []).push({ label: '', url: '' }))));
    return box;
  }

  /* ---------- Uploads ---------- */
  const slug = s => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'file';
  const newPath = (name, ext) => `assets/uploads/${Date.now().toString(36)}-${slug(name.replace(/\.[^.]+$/, ''))}.${ext}`;
  // Redrawing the photo shrinks it and drops hidden data such as the GPS position.
  async function shrink(file) {
    const img = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const k = Math.min(1, 1600 / Math.max(img.width, img.height)), c = document.createElement('canvas');
    c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    const type = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
    return new Promise((ok, no) => c.toBlob(b => b ? ok([b, type === 'image/png' ? 'png' : 'jpg']) : no(Error()), type, .85));
  }
  function upload(label, accept, done) {
    const input = el('input', { type: 'file', accept, tabIndex: -1, 'aria-hidden': 'true' });
    input.onchange = async () => {
      const f = input.files[0];
      if (!f) return;
      try {
        let path;
        if (accept === 'application/pdf') {
          if (f.type !== 'application/pdf' && !/\.pdf$/i.test(f.name)) return say('Please choose a PDF file.', true);
          if (f.size > 20e6) return say('That PDF is over 20 MB. Please choose a smaller one.', true);
          await addFile(path = newPath(f.name, 'pdf'), new Blob([f], { type: 'application/pdf' }));
        } else {
          const [blob, ext] = await shrink(f);
          await addFile(path = newPath(f.name, ext), blob);
        }
        edit(() => done(path));
      } catch { say('That picture could not be read. Try a JPG or PNG.', true); }
    };
    return el('span', {}, input, btn(label, () => input.click()));
  }
  function imageField(obj, key, altKey, label = 'Photo') {
    const src = files[obj[key]]?.url || obj[key];
    return el('div', {}, el('span', { className: 'lab', textContent: label }),
      el('div', { className: 'pic' }, src && el('img', { src, alt: '' }),
        upload(src ? 'Replace' : 'Choose photo', 'image/*', p => { obj[key] = p; }),
        src && btn('Remove', () => edit(() => { obj[key] = ''; }))),
      src && field('Describe the photo', obj, altKey, { note: 'Read aloud to visitors who cannot see it.' }));
  }
  const cvField = () => el('div', {}, el('span', { className: 'lab', textContent: 'CV file' }),
    el('div', { className: 'pic' }, el('span', { textContent: site.profile.cv ? site.profile.cv.split('/').pop() : 'No file yet' }),
      upload(site.profile.cv ? 'Replace PDF' : 'Choose PDF', 'application/pdf', p => { site.profile.cv = p; })));

  /* ---------- Forms ---------- */
  const move = (list, from, to) => list.splice(to, 0, list.splice(from, 1)[0]);
  const nameOf = (i, n) => i.title || (i.body || '').replace(/[*[\]]/g, '').slice(0, 50) || `Entry ${n + 1}`;

  function draw() {
    if (current !== 'profile' && !site.sections.some(s => s.id === current)) current = 'profile';
    current === 'profile' ? $('goProfile').setAttribute('aria-current', 'true') : $('goProfile').removeAttribute('aria-current');
    $('parts').replaceChildren(...site.sections.map((s, n) => {
      const b = btn(s.title || 'Untitled', () => open(s.id), { className: 'part' + (s.visible === false ? ' off' : '') });
      if (s.id === current) b.setAttribute('aria-current', 'true');
      const li = el('li', { draggable: true }, b);
      li.ondragstart = e => { e.dataTransfer.setData('text/x-section', String(n)); e.dataTransfer.effectAllowed = 'move'; };
      li.ondragover = e => { if (e.dataTransfer.types.includes('text/x-section')) { e.preventDefault(); li.classList.add('over'); } };
      li.ondragleave = () => li.classList.remove('over');
      li.ondrop = e => {
        if (!e.dataTransfer.types.includes('text/x-section')) return;
        e.preventDefault();
        const from = Number(e.dataTransfer.getData('text/x-section'));
        li.classList.remove('over');
        if (from !== n) edit(() => move(site.sections, from, from < n ? n - 1 : n));
      };
      return li;
    }));
    const top = $('form').scrollTop;
    $('form').replaceChildren(...(current === 'profile' ? profileForm() : sectionForm()));
    $('form').scrollTop = top;
  }
  function open(id, scroll = true) {
    if (id !== current) openItems = new Set([0]);
    current = id; draw(); $('form').scrollTop = 0;
    if (scroll) preview(id === 'profile' ? 'top' : id);
  }

  function profileForm() {
    const p = site.profile, on = el('input', { type: 'checkbox', checked: !!p.showBanner });
    on.onchange = () => change(() => { p.showBanner = on.checked; });
    return [el('h2', { textContent: 'Profile' }),
      imageField(p, 'photo', 'photoAlt', 'Profile photo'),
      field('Full name', p, 'name'), field('Short name', p, 'shortName', { note: 'Shown at the top left.' }),
      field('Headline', p, 'headline'), field('Motto', p, 'motto'),
      field('School or employer', p, 'affiliation'), field('Location', p, 'location'),
      field('Email', p, 'email'), linkField(p), cvField(),
      el('label', { className: 'check' }, on, 'Show the tendon drawing at the top')];
  }

  function sectionForm() {
    const list = site.sections, n = list.findIndex(s => s.id === current), s = list[n], kind = KINDS[s.layout] || KINDS.text;
    s.items ||= [];
    const title = el('h2', { textContent: s.title || 'Untitled' });
    const pick = el('select', { id: 'layout' }, ...Object.entries(KINDS).map(([k, v]) => el('option', { value: k, textContent: v[0], selected: k === s.layout })));
    pick.onchange = () => edit(() => { s.layout = pick.value; });
    const out = [title,
      el('div', { className: 'bar' },
        btn('Move up', () => edit(() => move(list, n, n - 1)), { disabled: n === 0 }),
        btn('Move down', () => edit(() => move(list, n, n + 1)), { disabled: n === list.length - 1 }),
        btn(s.visible === false ? 'Show' : 'Hide', () => edit(() => { s.visible = s.visible === false; })),
        btn('Delete section', () => edit(() => { list.splice(n, 1); current = list[Math.min(n, list.length - 1)]?.id || 'profile'; }))),
      field('Section title', s, 'title', { after: v => { title.textContent = v || 'Untitled'; $('parts').children[n].firstChild.textContent = v || 'Untitled'; } }),
      el('label', { htmlFor: 'layout', textContent: 'Layout' }), pick,
      field('Introduction (optional)', s, 'intro', { area: 2 })];
    if (s.layout === 'cv') return [...out, cvField()];

    out.push(el('h3', { textContent: s.layout === 'gallery' ? 'Photos' : 'Entries' }));
    s.items.forEach((i, k) => {
      const sum = el('summary', { textContent: nameOf(i, k) });
      const rename = () => { sum.textContent = nameOf(i, k); };
      const body = el('div', {}, ...kind[2].map(f =>
        f === 'tags' ? tagField(i) : f === 'links' ? linkField(i, s.layout === 'list' ? 1 : 9) : f === 'image' ? imageField(i, 'image', 'imageAlt')
          : field(f === 'subtitle' && s.layout === 'publications' ? 'Authors' : f === 'title' && s.layout === 'gallery' ? 'Caption' : NAMES[f], i, f,
            { area: f === 'body' ? 6 : 0, after: rename })),
        el('div', { className: 'bar' },
          btn('Move up', () => { openItems = new Set([k - 1]); edit(() => move(s.items, k, k - 1)); }, { disabled: k === 0 }),
          btn('Move down', () => { openItems = new Set([k + 1]); edit(() => move(s.items, k, k + 1)); }, { disabled: k === s.items.length - 1 }),
          btn('Delete entry', () => { openItems = new Set(); edit(() => s.items.splice(k, 1)); })));
      const d = el('details', { open: openItems.has(k) }, sum, body);
      d.ontoggle = () => d.open ? openItems.add(k) : openItems.delete(k);
      out.push(d);
    });
    out.push(btn(s.layout === 'gallery' ? 'Add photo' : 'Add entry', () => {
      openItems = new Set([s.items.length]);
      edit(() => s.items.push({}));
      const last = [...$('form').querySelectorAll('details')].pop();
      last.scrollIntoView({ block: 'nearest' }); last.querySelector('input:not([type=file]),textarea')?.focus();
    }, { className: 'wide' }));
    return out;
  }

  /* ---------- Dialogs ---------- */
  document.querySelectorAll('[data-close]').forEach(b => { b.onclick = () => b.closest('dialog').close(); });
  const ask = (title, text, yes) => new Promise(ok => {
    $('askT').textContent = title; $('askP').textContent = text; $('askYes').textContent = yes;
    let r = false;
    $('askYes').onclick = () => { r = true; $('askBox').close(); };
    $('askNo').onclick = () => $('askBox').close();
    $('askBox').onclose = () => ok(r);
    $('askBox').showModal();
  });
  $('kinds').append(...Object.entries(KINDS).map(([k, [name, about]]) => {
    const b = btn('', () => {
      $('addBox').close();
      const id = 's' + Date.now().toString(36);
      openItems = new Set([0]); current = id;
      edit(() => site.sections.push({ id, title: 'New section', layout: k, visible: true, intro: '', items: k === 'cv' ? [] : [{}] }));
      open(id);
      const t = $('form').querySelector('input'); t.focus(); t.select();
    });
    b.append(el('b', { textContent: name }), el('span', { textContent: about }));
    return b;
  }));

  /* ---------- GitHub ---------- */
  async function gh(path, body, method) {
    let r;
    try {
      r = await fetch(API + path, {
        method: method || (body ? 'POST' : 'GET'), cache: 'no-store', body: body && JSON.stringify(body),
        headers: { Accept: 'application/vnd.github+json', ...(token && { Authorization: 'Bearer ' + token }) }
      });
    } catch { throw Error('GitHub could not be reached. Check your connection and try again.'); }
    if (r.ok) return r.json();
    const e = Error(r.status === 401 ? 'GitHub did not accept the token. It may have expired: connect again with a new one.'
      : r.status === 403 || (r.status === 404 && method !== 'GET' && body) ? 'The token cannot write to this repository. Give it Contents: Read and write for ' + REPO + '.'
      : r.status === 422 || r.status === 409 ? 'The site changed on GitHub while publishing. Try again.'
      : `GitHub answered with an error (${r.status}). Try again in a minute.`);
    e.status = r.status;
    throw e;
  }
  const toBase64 = blob => new Promise((ok, no) => {
    const f = new FileReader(); f.onerror = () => no(f.error); f.onload = () => ok(f.result.split(',')[1]); f.readAsDataURL(blob);
  });
  const fromBase64 = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g, '')), c => c.charCodeAt(0)));
  async function liveSite(ref) {
    try { return unpack(fromBase64((await gh(`/contents/${FILE}?ref=${encodeURIComponent(ref)}`)).content)); }
    catch (e) { if (e.status === 404) return null; throw e; }
  }

  let afterSign = null;
  function signIn(then) {
    afterSign = then || null;
    $('token').value = ''; $('signErr').textContent = ''; $('signBox').showModal();
  }
  $('signGo').onclick = async () => {
    const t = $('token').value.trim(), old = token;
    if (!t) { $('signErr').textContent = 'Paste the token first.'; return; }
    $('signGo').disabled = true; token = t;
    try {
      const r = await gh('');
      if (!r.permissions?.push) throw Error('This token belongs to an account that cannot change ' + REPO + '.');
      ($('keep').checked ? localStorage : sessionStorage).setItem(TOKEN, t);
      $('token').value = ''; $('signBox').close(); refresh();
      const go = afterSign; afterSign = null; go?.();
    } catch (e) { token = old; $('signErr').textContent = e.message; }
    $('signGo').disabled = false;
  };
  $('token').onkeydown = e => { if (e.key === 'Enter') $('signGo').click(); };
  function signOut() { token = ''; sessionStorage.removeItem(TOKEN); localStorage.removeItem(TOKEN); refresh(); }

  const headOf = async branch => (await gh(`/git/ref/heads/${branch}`)).object.sha;
  const draftHead = async () => { try { return await headOf('draft'); } catch (e) { if (e.status === 404) return null; throw e; } };
  const treeOf = async commit => {
    const root = (await gh(`/git/commits/${commit}`)).tree.sha;
    const list = (await gh(`/git/trees/${root}?recursive=1`)).tree.filter(f => f.type === 'blob');
    return { root, shas: Object.fromEntries(list.map(f => [f.path, f.sha])) };
  };
  const entry = (path, sha) => ({ path, mode: '100644', type: 'blob', sha });
  const text = (path, content) => ({ path, mode: '100644', type: 'blob', content });
  async function commit(message, parents, tree, base_tree) {
    const t = await gh('/git/trees', base_tree ? { base_tree, tree } : { tree });
    return (await gh('/git/commits', { message, tree: t.sha, parents })).sha;
  }
  const TYPES = { pdf: 'application/pdf', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif' };
  // Private files are not on the public address, so the editor reads them from GitHub.
  const fetchFiles = (paths, shas) => Promise.all(paths.filter(p => shas[p] && !files[p]).map(async p => {
    const b = await gh('/git/blobs/' + shas[p]);
    const blob = new Blob([Uint8Array.from(atob(b.content.replace(/\s/g, '')), c => c.charCodeAt(0))], { type: TYPES[p.split('.').pop().toLowerCase()] || '' });
    files[p] = { blob, url: URL.createObjectURL(blob), sha: shas[p] };
  }));

  // Saves to GitHub. goPublic differs from isPublic when the owner flips the switch.
  async function send(goPublic = isPublic) {
    const flip = goPublic !== isPublic;
    if (busy || (!flip && !dirty())) return;
    if (!token) return signIn(() => send(goPublic));
    if (flip && !await ask(goPublic ? 'Make your site public?' : 'Make your site private?',
      goPublic ? 'Anyone with the address will see everything in the preview, including your CV file.'
        : 'Visitors will see a short "please check back soon" page. Your content and CV leave the public address, and you can keep editing here.',
      goPublic ? 'Make public' : 'Make private')) return;
    busy = true; refresh(); document.body.inert = true; say(goPublic ? 'Publishing…' : 'Saving…');
    let msg, bad = false;
    try {
      const branch = (await gh('')).default_branch, head = await headOf(branch), live = await liveSite(head);
      if (live && !live.private !== isPublic) throw Error('The site was switched between public and private somewhere else. Refresh this page; your draft is kept.');
      const draft = goPublic && isPublic ? null : await draftHead();
      const latest = isPublic ? live : await liveSite(draft || live.from);
      if (latest && !same(latest, base) && !same(latest, site)) {
        document.body.inert = false;
        const yes = await ask('The site changed somewhere else', 'It was updated on GitHub after you started this draft. Continuing replaces those updates with your version.', 'Use my version');
        if (!yes) throw Object.assign(Error('Nothing was changed. Your draft is still here.'), { calm: true });
        document.body.inert = true;
      }
      const main = await treeOf(head), full = [text(FILE, pack(site))];
      for (const path of refs(site)) {
        const f = files[path];
        if (f && !f.sha) f.sha = (await gh('/git/blobs', { content: await toBase64(f.blob), encoding: 'base64' })).sha;
        const sha = f?.sha || main.shas[path];
        if (sha) full.push(entry(path, sha));
      }
      if (goPublic) {
        const c = await commit(flip ? 'Make the site public' : 'Update site content', [head], full, main.root);
        await gh(`/git/refs/heads/${branch}`, { sha: c }, 'PATCH');
      } else {
        const c = await commit('Save private draft', draft ? [draft] : [], full);
        if (draft) await gh('/git/refs/heads/draft', { sha: c }, 'PATCH');
        else await gh('/git/refs', { ref: 'refs/heads/draft', sha: c });
        if (flip) {
          const gone = Object.keys(main.shas).filter(p => /^assets\/(?!fonts\/|icon\.svg$)/.test(p)).map(p => entry(p, null));
          const s = await commit('Make the site private', [head], [text(FILE, pack({ private: true, profile: { name: site.profile.name } })), ...gone], main.root);
          await gh(`/git/refs/heads/${branch}`, { sha: s }, 'PATCH');
          await fetchFiles(refs(site), main.shas);
        }
      }
      base = clone(site); isPublic = goPublic;
      db('readwrite', s => { refs(site).forEach(p => s.delete(p)); }).catch(() => {});
      msg = goPublic ? 'Published. The public page updates in a minute or two.'
        : flip ? 'Your site is private. The public page changes in a minute or two.' : 'Saved. Not on your public site.';
    } catch (e) { msg = e.message; bad = !e.calm; if (e.status === 401) signOut(); }
    busy = false; document.body.inert = false; refresh(); say(msg, bad);
  }

  /* ---------- Wiring ---------- */
  document.querySelectorAll('.repoName').forEach(e => { e.textContent = REPO; });
  $('tokenLink').href = 'https://github.com/settings/personal-access-tokens/new?' + new URLSearchParams({
    name: 'Edit my website', description: 'Lets the edit page publish changes', target_name: REPO.split('/')[0], expires_in: '90', contents: 'write' });
  $('goProfile').onclick = () => open('profile');
  $('add').onclick = () => $('addBox').showModal();
  $('undo').onclick = () => step(past, future);
  $('redo').onclick = () => step(future, past);
  $('publish').onclick = () => send();
  $('visibility').onclick = () => send(!isPublic);
  $('unlock').onclick = () => signIn(boot);
  $('account').onclick = () => { if (!token) return signIn(); signOut(); if (!isPublic) location.reload(); };
  $('discard').onclick = async () => {
    if (!await ask('Discard your changes?', 'Everything you changed since you last saved to GitHub will be removed.', 'Discard changes')) return;
    site = clone(base); past = []; future = []; refresh(); draw();
  };
  document.querySelectorAll('.switch button').forEach(b => {
    b.onclick = () => {
      document.body.dataset.pane = b.dataset.pane;
      document.querySelectorAll('.switch button').forEach(x => x.setAttribute('aria-pressed', x === b));
      if (b.dataset.pane === 'view') preview(current === 'profile' ? 'top' : current);
    };
  });
  addEventListener('keydown', e => {
    if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== 'z' || document.querySelector('dialog[open]')) return;
    e.preventDefault(); e.shiftKey ? step(future, past) : step(past, future);
  });
  addEventListener('message', e => {
    if (e.source !== $('view').contentWindow || e.origin !== location.origin || !site) return;
    if (e.data.ready) preview();
    if (e.data.edit) open(e.data.edit, false);
  });

  const lock = on => { $('lock').hidden = !on; document.body.classList.toggle('locked', on); };
  async function boot() {
    let live = window.SITE;
    say('Loading…');
    try {
      // The public copy can lag a minute behind GitHub after publishing, so ask GitHub first.
      if (token || /\.github\.io$/.test(location.hostname)) {
        try { live = await liveSite('HEAD') || live; } catch (e) { if (e.status === 401) throw e; }
      }
      isPublic = !live.private;
      if (!isPublic && !token) { say(''); return lock(true); }
      await loadFiles();
      let draft = null;
      try { draft = JSON.parse(localStorage.getItem(DRAFT)); } catch { /* unreadable draft */ }
      if (!draft?.site?.profile || !Array.isArray(draft.site.sections)) { draft = null; await clearFiles(); }
      if (!isPublic) {
        const at = await draftHead() || live.from;
        live = await liveSite(at);
        await fetchFiles([...new Set([...refs(live), ...(draft ? refs(draft.site) : [])])], (await treeOf(at)).shas);
      }
      base = draft ? draft.base : live; site = draft ? draft.site : clone(live);
      lock(false); refresh(); draw();
    } catch (e) {
      if (e.status === 401) { signOut(); isPublic = !window.SITE.private; if (isPublic) return boot(); }
      if (!isPublic) lock(true);
      say(e.message, true);
    }
  }
  const load = document.createElement('script');
  load.src = 'content.js?t=' + Date.now();
  load.onerror = () => say('The site content could not be loaded. Refresh the page.', true);
  load.onload = boot;
  document.head.append(load);
})();
