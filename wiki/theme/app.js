// 复生 Wiki: theme, drawer, search, folding, tabs, sorting, inventory slots.
// No dependencies and no requests besides search-index.js, so it also works from file://.
(() => {
  const html = document.documentElement;
  const root = new URL('.', document.currentScript.src).href;  // the site root, wherever the page itself lives
  const phone = matchMedia('(max-width: 850px)');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const all = (selector, from = document) => [...from.querySelectorAll(selector)];
  const el = (tag, props = {}, ...children) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children);
    return node;
  };
  const store = {
    get(key) { try { return localStorage.getItem('wiki-' + key); } catch { return null; } },
    set(key, value) { try { localStorage.setItem('wiki-' + key, value); } catch { /* storage is off */ } },
  };
  const actions = {};
  document.addEventListener('click', (event) => {
    const button = event.target.closest('[data-do]');
    if (button) actions[button.dataset.do]?.(button);
  });

  // ---------- theme and page width ----------

  const system = matchMedia('(prefers-color-scheme: dark)');
  const setTheme = (name) => {
    html.dataset.theme = name;
    for (const b of all('[data-do="theme"]')) b.setAttribute('aria-pressed', name === 'dark');
  };
  setTheme(html.dataset.theme);
  system.addEventListener('change', () => { if (!store.get('theme')) setTheme(system.matches ? 'dark' : 'light'); });
  actions.theme = () => {
    setTheme(html.dataset.theme === 'dark' ? 'light' : 'dark');
    store.set('theme', html.dataset.theme);
  };
  const setWidth = (fixed) => {
    html.dataset.width = fixed ? 'fixed' : 'full';
    for (const b of all('[data-do="width"]')) b.setAttribute('aria-pressed', fixed);
  };
  setWidth(html.dataset.width === 'fixed');
  actions.width = () => {
    setWidth(html.dataset.width !== 'fixed');
    store.set('width', html.dataset.width);
  };

  actions.notice = (button) => {
    const box = button.closest('.site-notice');
    store.set('notice', box.dataset.notice);
    html.classList.add('no-notice');
  };
  actions.print = () => print();

  // ---------- drawer (phone) ----------

  const sidebar = document.getElementById('sidebar');
  const behind = all('.site-header, #content, .site-footer, .last-mod');
  const setDrawer = (open) => {
    html.classList.toggle('drawer-open', open);
    for (const node of behind) node.inert = open;
    const button = document.querySelector('[data-do="drawer"]');
    button.setAttribute('aria-expanded', open);
    (open ? sidebar.querySelector('a, button') : button).focus();
  };
  actions.drawer = () => setDrawer(!html.classList.contains('drawer-open'));

  // ---------- folding: [隐藏] buttons, sidebar groups ----------

  const fold = (button, open) => {
    button.setAttribute('aria-expanded', open);
    document.getElementById(button.getAttribute('aria-controls')).hidden = !open;
    if (button.classList.contains('toggle')) button.textContent = open ? '隐藏' : '显示';
  };
  for (const table of all('table.collapsible')) {
    const body = table.tBodies[0];
    body.id ||= 'fold-' + all('table.collapsible').indexOf(table);
    const button = el('button', { type: 'button', className: 'toggle' });
    button.setAttribute('aria-controls', body.id);
    table.tHead.rows[0].cells[table.tHead.rows[0].cells.length - 1].prepend(button);
    fold(button, !table.classList.contains('collapsed'));
  }
  document.addEventListener('click', (event) => {
    const button = event.target.closest('button[aria-controls][aria-expanded]');
    if (!button || button.dataset.do) return;
    const open = button.getAttribute('aria-expanded') !== 'true';
    fold(button, open);
    if (button.closest('.portlet')) store.set(button.getAttribute('aria-controls'), open ? 'open' : 'closed');
  });
  for (const button of all('.portlet h2 button')) {
    const saved = store.get(button.getAttribute('aria-controls'));
    if (saved) fold(button, saved === 'open');
  }

  // ---------- 目录 in the sidebar, follows the reader (desktop) ----------

  const contents = document.querySelector('.toc > ol');
  if (contents) {
    const list = contents.cloneNode(true);
    for (const number of all('.toc-no', list)) number.remove();
    for (const ol of all('ol', list)) ol.replaceWith(el('ul', {}, ...ol.children));
    const ul = el('ul', {}, el('li', {}, el('a', { href: '#content', textContent: '（顶部）' })), ...list.children);
    const body = el('div', { className: 'portlet-body', id: 'side-toc' }, ul);
    const button = el('button', { type: 'button', textContent: '目录' });
    button.setAttribute('aria-controls', 'side-toc');
    button.setAttribute('aria-expanded', 'true');
    sidebar.append(el('section', { className: 'portlet portlet-toc' }, el('h2', {}, button), body));
    const links = all('a', ul), targets = links.map((a) => document.getElementById(decodeURIComponent(a.hash.slice(1))));
    let current, waiting;
    const follow = () => {
      waiting = false;
      if (phone.matches) return;
      let i = 0;
      while (i + 1 < targets.length && targets[i + 1].getBoundingClientRect().top < 120) i++;
      if (links[i] === current) return;
      current?.removeAttribute('aria-current');
      current = links[i];
      current.setAttribute('aria-current', 'true');
      const top = current.offsetTop - body.offsetTop;
      if (top < body.scrollTop || top > body.scrollTop + body.clientHeight - 30) body.scrollTop = top - body.clientHeight / 2;
    };
    addEventListener('scroll', () => { if (!waiting) { waiting = true; requestAnimationFrame(follow); } }, { passive: true });
    follow();
  }

  // ---------- sections fold on phones ----------

  const sections = all('.sec');
  const setSection = (section, open) => {
    section.classList.toggle('open', open);
    section.querySelector('.sec-toggle').setAttribute('aria-expanded', open);
    section.lastElementChild.hidden = open ? false : 'until-found';
  };
  const layout = () => {
    if (html.classList.contains('drawer-open') && !phone.matches) setDrawer(false);
    sections.forEach((section, i) => {
      const toggle = section.querySelector('.sec-toggle'), body = section.lastElementChild;
      body.id ||= 'sec-' + (i + 1);
      if (phone.matches) {
        toggle.setAttribute('role', 'button');
        toggle.setAttribute('aria-controls', body.id);
        toggle.tabIndex = 0;
        setSection(section, section.classList.contains('open'));
      } else {
        for (const name of ['role', 'tabindex', 'aria-expanded', 'aria-controls']) toggle.removeAttribute(name);
        body.hidden = false;
      }
    });
    html.classList.add('ready');
  };
  layout();
  phone.addEventListener('change', layout);
  document.addEventListener('click', (event) => {
    const heading = phone.matches && !event.target.closest('a') && event.target.closest('.sec > .heading');
    if (heading) setSection(heading.parentElement, !heading.parentElement.classList.contains('open'));
  });
  document.addEventListener('beforematch', (event) => {  // find in page opens what it finds
    const section = event.target.closest('.sec');
    if (section) setSection(section, true);
  });

  // ---------- tabs ----------

  const pickTab = (tab, focus) => {
    for (const other of tab.parentElement.children) {
      const on = other === tab;
      other.setAttribute('aria-selected', on);
      other.tabIndex = on ? 0 : -1;
      document.getElementById(other.getAttribute('aria-controls')).classList.toggle('is-on', on);
    }
    if (focus) tab.focus();
  };
  document.addEventListener('click', (event) => {
    const tab = event.target.closest('[role="tab"]');
    if (tab) pickTab(tab);
  });

  // a link into a folded section or a hidden tab shows it first
  const reveal = () => {
    const target = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (!target) return;
    const section = target.closest('.sec'), panel = target.closest('.tab-panel');
    if (panel) pickTab(document.getElementById(panel.getAttribute('aria-labelledby')));
    if (section && phone.matches) setSection(section, true);
    if (section || panel) target.scrollIntoView();
  };
  addEventListener('hashchange', reveal);
  document.addEventListener('click', (event) => {
    if (event.target.closest('a[href^="#"]')?.hash === location.hash) reveal();
  });
  reveal();

  // ---------- search ----------

  const form = document.querySelector('.search'), input = form.querySelector('input'), results = form.querySelector('.suggest');
  let index, picked = -1, hits = [];
  const loadIndex = () => index ??= new Promise((resolve) => {
    const script = el('script', { src: root + 'search-index.js' });
    script.onload = () => resolve(window.WIKI_INDEX);
    script.onerror = () => resolve([]);
    document.head.append(script);
  });
  const weigh = (page, word) => {
    const title = page.t.toLowerCase(), more = (page.k || '').toLowerCase();
    if (title === word) return 100;
    if (title.startsWith(word)) return 80 - title.length;
    if (title.includes(word)) return 60 - title.length;
    if (more.split(' ').some((k) => k.startsWith(word))) return 40;
    return more.includes(word) || (page.d || '').toLowerCase().includes(word) ? 20 : 0;
  };
  const find = async () => {
    const words = input.value.trim().toLowerCase().split(/\s+/).filter(Boolean), pages = await loadIndex();
    hits = pages.map((page) => {
      const marks = words.map((word) => weigh(page, word));
      return { page, mark: marks.includes(0) ? 0 : marks.reduce((a, b) => a + b, 0) };
    }).filter((hit) => hit.mark > 0).sort((a, b) => b.mark - a.mark).slice(0, 10).map((hit) => hit.page);
    picked = -1;
    results.replaceChildren(...hits.map((page, i) => {
      const thumb = el('div', { className: 'thumb' });
      if (page.i) thumb.append(el('img', { src: root + page.i, alt: '' }));
      const row = el('li', { id: 'hit-' + i }, thumb, el('div', {}, el('b', { textContent: page.t }), el('span', { textContent: page.d || '' })));
      row.setAttribute('role', 'option');
      return row;
    }));
    if (words.length && !hits.length) results.append(el('li', { className: 'empty', textContent: `没有与“${input.value.trim()}”匹配的页面` }));
    const open = words.length > 0;
    results.hidden = !open;
    input.setAttribute('aria-expanded', open);
    input.removeAttribute('aria-activedescendant');
  };
  const pick = (i) => {
    picked = (i + hits.length) % hits.length;
    [...results.children].forEach((row, n) => row.setAttribute('aria-selected', n === picked));
    results.children[picked].scrollIntoView({ block: 'nearest' });
    input.setAttribute('aria-activedescendant', 'hit-' + picked);
  };
  const visit = (page) => { if (page) location.href = root + page.u; };
  const closeSearch = () => {
    results.hidden = true;
    input.setAttribute('aria-expanded', 'false');
    if (!html.classList.contains('search-open')) return;
    html.classList.remove('search-open');
    document.querySelector('[data-do="search"]').focus();
  };
  actions.search = () => { html.classList.add('search-open'); input.focus(); };
  actions['close-search'] = closeSearch;
  actions.random = async () => {
    const others = (await loadIndex()).filter((page) => root + page.u !== location.href.split('#')[0]);
    visit(others[Math.floor(Math.random() * others.length)]);
  };
  input.addEventListener('focus', () => { loadIndex(); if (input.value) find(); });
  input.addEventListener('input', find);
  input.addEventListener('keydown', (event) => {
    if (event.isComposing || !hits.length) return;
    if (event.key === 'ArrowDown') pick(picked + 1);
    else if (event.key === 'ArrowUp') pick(picked < 0 ? hits.length - 1 : picked - 1);
    else return;
    event.preventDefault();
  });
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (picked < 0) await find();
    visit(hits[Math.max(picked, 0)]);
  });
  results.addEventListener('mousedown', (event) => event.preventDefault());  // keep the focus in the field
  results.addEventListener('click', (event) => visit(hits[[...results.children].indexOf(event.target.closest('li'))]));
  document.addEventListener('click', (event) => { if (!phone.matches && !form.contains(event.target)) closeSearch(); });

  // ---------- 更多 menu ----------

  const menu = document.querySelector('.tab-more');
  for (const type of ['click', 'focusin']) {
    document.addEventListener(type, (event) => { if (!menu.contains(event.target)) menu.open = false; });
  }

  // ---------- keys ----------

  document.addEventListener('keydown', (event) => {
    const { key, target } = event;
    if (key === 'Escape') {
      if (html.classList.contains('drawer-open')) setDrawer(false);
      if (menu.open) { menu.open = false; menu.firstElementChild.focus(); }
      closeSearch();
      hideTip();
    } else if (key === '/' && !target.closest('input, textarea') && !event.ctrlKey && !event.metaKey) {
      event.preventDefault();
      if (phone.matches) actions.search(); else input.focus();
    } else if ((key === 'Enter' || key === ' ') && target.matches('.sec-toggle')) {
      event.preventDefault();
      target.click();
    } else if (target.matches('[role="tab"]')) {
      const tabs = [...target.parentElement.children], at = tabs.indexOf(target);
      const next = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: tabs.length - 1 }[key];
      if (next === undefined) return;
      event.preventDefault();
      pickTab(tabs[(next + tabs.length) % tabs.length], true);
    }
  });

  // ---------- sortable tables ----------

  const valueOf = (cell) => cell.dataset.sort ?? cell.textContent.trim();
  const spread = (body) => {  // give every row its own copy of a cell that spans rows, or rows cannot move
    for (const row of [...body.rows]) {
      for (const cell of [...row.cells]) {
        const span = cell.rowSpan;
        if (span < 2) continue;
        cell.rowSpan = 1;
        for (let next = row, n = 1; n < span; n++) {
          next = next.nextElementSibling;
          next.insertBefore(cell.cloneNode(true), next.cells[cell.cellIndex] || null);
        }
      }
    }
  };
  for (const table of all('table.sortable')) {
    const heads = [...table.tHead.rows[table.tHead.rows.length - 1].cells], body = table.tBodies[0], start = [...body.rows];
    let columns = 0;
    heads.forEach((head) => {
      const column = columns;
      columns += head.colSpan;
      if (head.classList.contains('unsortable')) return;
      const name = [...head.childNodes].filter((node) => !node.classList?.contains('toggle'));
      const button = el('button', { type: 'button', className: 'sorter', title: '排序' }, ...name);
      head.append(button);
      head.classList.add('sort');
      button.addEventListener('click', () => {
        spread(body);
        const order = { ascending: 'descending', descending: 'none' }[head.getAttribute('aria-sort')] || 'ascending';
        for (const other of heads) other.removeAttribute('aria-sort');
        let rows = start;
        if (order !== 'none') {
          head.setAttribute('aria-sort', order);
          const number = (row) => parseFloat(valueOf(row.cells[column]).replaceAll(',', ''));
          const numeric = start.every((row) => !Number.isNaN(number(row)));
          rows = [...start].sort((a, b) => numeric ? number(a) - number(b)
            : valueOf(a.cells[column]).localeCompare(valueOf(b.cells[column]), 'zh-Hans-CN', { numeric: true }));
          if (order === 'descending') rows.reverse();
        }
        body.append(...rows);
      });
    });
  }

  // expected drops for a number of kills
  document.addEventListener('input', (event) => {
    if (!event.target.matches('.kills')) return;
    const kills = Math.max(0, event.target.valueAsNumber || 0);
    for (const cell of all('[data-mean]', event.target.closest('table'))) {
      const total = cell.dataset.mean * kills;
      cell.textContent = total.toFixed(total && total < .01 ? 4 : 2);
    }
  });

  // a table wider than the page scrolls inside itself; then it has to be reachable with the keyboard
  const watch = new ResizeObserver((entries) => {
    for (const { target } of entries) {
      const wide = target.scrollWidth > target.clientWidth + 1;
      if (wide === target.hasAttribute('tabindex')) continue;
      if (wide) {
        const near = target.closest('.sec')?.querySelector('h2').textContent.trim();
        target.tabIndex = 0;
        target.setAttribute('role', 'region');
        target.setAttribute('aria-label', target.dataset.label || `${near || '表格'}（可横向滚动）`);
      } else for (const name of ['tabindex', 'role', 'aria-label']) target.removeAttribute(name);
    }
  });
  for (const box of all('.table-wrap')) watch.observe(box);

  // ---------- inventory slots ----------

  const cycles = all('.slot.cycle').map((slot) => ({ slot, items: all('.item', slot), at: 0 }));
  if (cycles.length && !still.matches) {
    setInterval(() => {
      if (document.hidden) return;
      for (const c of cycles) {
        if (c.slot.matches(':hover, :focus-within')) continue;
        c.items[c.at].classList.remove('is-on');
        c.at = (c.at + 1) % c.items.length;
        c.items[c.at].classList.add('is-on');
      }
    }, 2000);
  }
  let tip;
  const hideTip = () => { tip?.remove(); tip = null; };
  const showTip = (item, x, y) => {
    if (!tip) document.body.append(tip = el('div', { className: 'mc-tip' }));
    if (tip.item !== item) {
      tip.item = item;
      tip.replaceChildren(item.dataset.tip, ...(item.dataset.note ? [el('small', { textContent: item.dataset.note })] : []));
    }
    const { width, height } = tip.getBoundingClientRect();
    const left = x + 14 + width > innerWidth ? x - 14 - width : x + 14;
    tip.style.transform = `translate(${Math.max(4, left)}px, ${Math.max(4, Math.min(y - 30, innerHeight - height - 4))}px)`;
  };
  document.addEventListener('pointermove', (event) => {
    const item = event.pointerType !== 'touch' && event.target.closest?.('[data-tip]');
    if (item) showTip(item, event.clientX, event.clientY); else hideTip();
  });
  document.addEventListener('focusin', (event) => {
    if (!event.target.matches('[data-tip]:focus-visible')) return;
    const box = event.target.getBoundingClientRect();
    showTip(event.target, box.right, box.bottom);
  });
  document.addEventListener('focusout', hideTip);

  // ---------- sounds ----------

  let playing;
  const mark = (button, on) => {
    button.querySelector('.icon').className = 'icon ' + (on ? 'i-stop' : 'i-sound');
    button.setAttribute('aria-pressed', on);
  };
  document.addEventListener('click', (event) => {
    const button = event.target.closest('.sound');
    if (!button) return;
    const again = playing?.button === button;
    if (playing) { playing.audio.pause(); mark(playing.button, false); playing = null; }
    if (again) return;
    const audio = new Audio(root + button.dataset.src);
    playing = { button, audio };
    mark(button, true);
    audio.onended = audio.onerror = () => { mark(button, false); if (playing?.audio === audio) playing = null; };
    audio.play();
  });
})();
