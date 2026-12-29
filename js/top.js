// トップページ（/index.html）専用：メニューの開閉と、支援実績の展開・検索。
// 実績のデータは index.html の #works-list にだけ置く。検索語は計測に送らない。
(() => {
  const $ = id => document.getElementById(id);

  const menu = document.querySelector('.menu'), nav = $('nav');
  const setMenu = on => {
    nav.classList.toggle('open', on);
    menu.textContent = on ? '閉じる −' : 'メニュー ＋';
    menu.setAttribute('aria-expanded', on);
  };
  menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus(); }
  });

  $('ask-copy').addEventListener('click', async () => {
    const el = $('ask-text');
    try {
      await navigator.clipboard.writeText(el.textContent.trim());
      $('ask-copied').textContent = 'コピーしました';
    } catch {
      getSelection().selectAllChildren(el);
      $('ask-copied').textContent = '文を選択しました。長押しなどでコピーしてください';
    }
  });

  const rows = [...$('works-list').children].map(el => ({
    el,
    top: 'top' in el.dataset,
    topic: el.dataset.topic,
    sector: el.querySelector('.k').textContent.trim(),
    text: el.querySelector('.v').textContent.trim()
  }));
  const norm = s => s.normalize('NFKC').toLowerCase().trim();
  const addOptions = (select, values) => [...new Set(values)].forEach(v => select.add(new Option(v, v)));
  addOptions($('topic'), rows.map(r => r.topic));
  addOptions($('sector'), rows.map(r => r.sector).sort((a, b) => a.localeCompare(b, 'ja')));

  let open = false;
  const render = () => {
    const q = norm($('query').value), topic = $('topic').value, sector = $('sector').value;
    let n = 0;
    rows.forEach(r => {
      const show = open
        ? (!topic || r.topic === topic) && (!sector || r.sector === sector) && norm(r.sector + ' ' + r.topic + ' ' + r.text).includes(q)
        : r.top;
      r.el.hidden = !show;
      if (show) n++;
    });
    $('count').textContent = !open ? '' : n ? `${n}件 ／ 全${rows.length}件` : '該当なし。条件を変えてお試しください。';
    $('filters').hidden = !open;
    $('more').textContent = open ? '代表的な支援だけに戻す −' : `支援内容をすべて見る・検索（${rows.length}件）＋`;
    $('more').setAttribute('aria-expanded', open);
  };
  const clear = () => { $('query').value = $('topic').value = $('sector').value = ''; render(); };
  const toggle = on => {
    open = on;
    clear();
    $('works').scrollIntoView();
    (on ? $('query') : $('more')).focus({ preventScroll: true });
  };
  $('filters').addEventListener('input', render);
  $('clear').addEventListener('click', () => { clear(); $('query').focus({ preventScroll: true }); });
  $('close').addEventListener('click', () => toggle(false));
  $('more').addEventListener('click', () => toggle(!open));
  render();
})();
