{
  const $ = (s, root = document) => [...root.querySelectorAll(s)];
  const sections = $('main>section'), nav = document.getElementById('nav'), menu = document.getElementById('menu');
  document.documentElement.classList.add('js');

  // a round pixel moon; level 0 to 4 is how much of it is lit. The full moon is red, as in the sky of the game
  const SPOTS = [[.32, .3, .13], [.62, .24, .08], [.7, .55, .15], [.4, .62, .1], [.24, .52, .06], [.55, .8, .08], [.5, .42, .05]];
  const LIT = ['#d8c99a', '#e6d9ae', '#f6eecb'], RED = ['#8d1a14', '#b4251b', '#d62a1c'];
  const moon = (canvas, level) => {
    const [spots, rim, face] = level === 4 ? RED : LIT, n = canvas.width, c = canvas.getContext('2d'), r = n / 2 - 1;
    c.clearRect(0, 0, n, n);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const dx = x + .5 - n / 2, dy = y + .5 - n / 2;
      if (dx * dx + dy * dy > r * r) continue;
      const half = Math.sqrt(r * r - dy * dy), lit = dx > half * (1 - level / 2);
      const spot = SPOTS.some(([a, b, s]) => Math.hypot(x / n - a, y / n - b) < s), edge = Math.hypot(dx, dy) > r * .86;
      c.fillStyle = lit ? (spot ? spots : edge ? rim : face) : (spot ? '#2c2136' : '#35283f');
      c.fillRect(x, y, 1, 1);
    }
  };
  for (const i of $('i.moon')) {
    const c = document.createElement('canvas');
    c.width = c.height = 13;
    i.append(c);
    moon(c, +i.dataset.moon);
  }

  const data = JSON.parse(document.getElementById('data').textContent), sky = document.getElementById('sky');
  const figures = $('#numbers dd'), picks = $('.picks button');
  const pick = (level) => {
    moon(sky, level);
    document.documentElement.style.setProperty('--lit', level / 4);
    data.forEach(([, values], i) => { figures[i].textContent = values[level]; });
    for (const b of picks) b.setAttribute('aria-pressed', b.dataset.level == level);
  };
  for (const b of picks) b.addEventListener('click', () => pick(+b.dataset.level));
  pick(4);

  const route = () => {
    const at = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    const page = at?.closest('main>section') ?? sections[0];
    for (const s of sections) s.classList.toggle('on', s === page);
    for (const a of $('a', nav)) a.getAttribute('href') === '#' + page.id ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
    document.title = page.id === 'home' ? '复生 wiki' : page.dataset.title + ' - 复生 wiki';
    nav.classList.remove('open');
    menu.setAttribute('aria-expanded', 'false');
    if (at && at !== page) at.scrollIntoView(); else scrollTo(0, 0);
  };
  addEventListener('hashchange', route);
  route();
  menu.addEventListener('click', () => menu.setAttribute('aria-expanded', nav.classList.toggle('open')));

  for (const t of $('table.stack')) for (const row of t.tBodies[0].rows) [...row.cells].forEach((c, i) => { c.dataset.l = t.rows[0].cells[i].textContent; });

  const filter = document.getElementById('block-search');
  filter.addEventListener('input', () => {
    const q = filter.value.trim().toLowerCase().replace(/^minecraft:/, '').replace(/ /g, '_');
    for (const row of $('table.blocks tbody tr')) {
      let any = false;
      for (const c of $('code', row)) { c.hidden = !c.textContent.includes(q); any ||= !c.hidden; }
      row.hidden = !any;
      const d = row.querySelector('details');
      d.open = q ? any : $('code', d).length < 13;
    }
  });

  // search: headings and items first, then text
  const box = document.getElementById('search'), list = document.getElementById('results');
  const entries = [];
  for (const s of sections.slice(1)) {
    entries.push({ id: s.id, name: s.dataset.title, page: '' });
    for (const h of $('h3,article h2', s)) if (!h.closest('.release')) entries.push({ id: h.closest('article')?.id || s.id, name: h.textContent, page: s.dataset.title });
  }
  const texts = sections.slice(1).map((s) => {
    const copy = s.cloneNode(true);
    for (const d of $('.dev', copy)) d.remove();
    return { id: s.id, name: s.dataset.title, text: copy.textContent.replace(/\s+/g, ' ') };
  });
  const search = () => {
    const q = box.value.trim().toLowerCase();
    list.hidden = !q;
    if (!q) return;
    const seen = new Set(), found = [];
    const add = (id, name, note) => { const k = id + name; if (!seen.has(k) && found.length < 12) { seen.add(k); found.push([id, name, note]); } };
    for (const e of entries) if (e.name.toLowerCase().includes(q)) add(e.id, e.name, e.page);
    for (const t of texts) { const i = t.text.toLowerCase().indexOf(q); if (i >= 0) add(t.id, t.name, '…' + t.text.slice(Math.max(0, i - 16), i + 34) + '…'); }
    list.replaceChildren(...found.map(([id, name, note]) => {
      const a = document.createElement('a'), small = document.createElement('small');
      a.href = '#' + id; a.textContent = name; small.textContent = note;
      if (note) a.append(small);
      return a;
    }));
    if (!found.length) { const p = document.createElement('p'); p.textContent = '没有找到'; list.append(p); }
  };
  box.addEventListener('input', search);
  box.addEventListener('focus', search);
  box.addEventListener('keydown', (e) => { if (e.key === 'Enter') list.querySelector('a')?.click(); if (e.key === 'Escape') list.hidden = true; });
  document.addEventListener('click', (e) => { if (!e.target.closest('.find') || e.target.closest('#results a')) list.hidden = true; });
}
