// Shared client-side filter/sort behaviour for the GPU and CPU listing hubs.
// The data attributes and DOM ids are the only differences between them.
export function setupBenchmarkFilter({ prefix, sortKeys, descending }) {
  const ui = JSON.parse(document.getElementById(`${prefix}-i18n`).textContent);
  const cards = [...document.querySelectorAll(`#${prefix}-grid a[data-brand]`)];
  const sections = [
    ...document.querySelectorAll(`#${prefix}-grid section[data-brand-section], #${prefix}-grid [data-tier-section]`)
  ];
  const countEl = document.getElementById(`${prefix}-result-count`);
  const grid = document.getElementById(`${prefix}-grid`);
  let brand = 'all';
  let tier = 'all';
  let query = '';
  let sort = 'score-desc';

  function apply() {
    let visible = 0;
    for (const card of cards) {
      const show = (brand === 'all' || card.dataset.brand === brand) &&
        (tier === 'all' || card.dataset.tier === tier) &&
        (!query || card.dataset.name.includes(query));
      card.hidden = !show;
      if (show) visible++;
    }
    for (const section of sections) {
      section.hidden = ![...section.querySelectorAll('a[data-brand]')].some(card => !card.hidden);
    }
    if (countEl) {
      countEl.textContent = visible === cards.length
        ? ui.count.replace('{n}', cards.length)
        : ui.countOf.replace('{f}', visible).replace('{t}', cards.length);
    }
  }

  function applySort() {
    const key = sortKeys[sort];
    const desc = descending.includes(sort);
    for (const container of document.querySelectorAll(`#${prefix}-grid [data-tier-section] > div.grid`)) {
      const items = [...container.children];
      items.sort((a, b) => {
        const av = key === 'name' ? a.dataset.name : Number(a.dataset[key]);
        const bv = key === 'name' ? b.dataset.name : Number(b.dataset[key]);
        if (av < bv) return desc ? 1 : -1;
        if (av > bv) return desc ? -1 : 1;
        return 0;
      });
      for (const item of items) container.appendChild(item);
    }
  }

  document.getElementById(`${prefix}-search`)?.addEventListener('input', event => {
    query = event.target.value.trim().toLowerCase();
    apply();
  });
  document.getElementById(`${prefix}-sort`)?.addEventListener('change', event => {
    sort = event.target.value;
    applySort();
  });
  if (grid) {
    for (const type of ['brand', 'tier']) {
      grid.parentElement.addEventListener('click', event => {
        const btn = event.target.closest(`button[data-${type}]`);
        if (!btn) return;
        if (type === 'brand') brand = btn.dataset.brand;
        else tier = btn.dataset.tier;
        for (const other of document.querySelectorAll(`.${type}-filter`)) {
          other.setAttribute('aria-pressed', String(other === btn));
        }
        apply();
      });
    }
  }
}
