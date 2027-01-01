// The overview and the sortable table both read WORLD_DRAFT.leaderboard.
(() => {
  'use strict';
  const figure = document.querySelector('#performance');
  const rows = window.WORLD_DRAFT?.leaderboard;
  if (!figure || !rows?.length) return;

  const styles = {
    'gwm-elysium-v1': ['gwm-elysium-v1', '#91a2c1'],
    lynnreal2: ['lynnreal', '#567dc8'],
    lynnreal: ['lynnreal', '#82a6d7'],
    seedance: ['bytedance', '#9981c8'],
    minimax: ['minimax', '#d998a4'],
    wan3: ['wan', '#a38ac9'],
    bernini: ['bytedance', '#78aaa8'],
    solar: ['solar', '#bf94aa'],
    wan22: ['wan', '#899acc'],
    c2r: ['adobe', '#d5a187'],
    pixrenderer: ['pixrenderer', '#e2b762'],
    vino: ['kling', '#85b7b2'],
    univideo: ['kling', '#76a1b9'],
    omniweaving: ['hunyuan', '#84aed1'],
    wan21: ['wan', '#b3a5cf']
  };
  const number = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2, maximumFractionDigits: 2, roundingMode: 'halfEven'
  });

  // Appendix B.4. Prefer reported composites to arithmetic on rounded metrics.
  function scores(row) {
    const {structure, appearance, binding, adherence, retention, penalty, leakage, overall} = row;
    let {rendering, granularity, robustness} = row;
    if (granularity == null && [structure, appearance, binding].every(Number.isFinite)) {
      granularity = 50 + (structure + appearance + binding) / 6;
    }
    if (robustness == null && [adherence, retention, penalty, leakage].every(Number.isFinite)) {
      robustness = (adherence + retention + (100 - Math.max(0, penalty)) + (100 - leakage)) / 4;
    }
    // Rendering averages nine cell-level geometric means. The four grid averages
    // cannot reproduce it. Where all other components exist, invert Overall.
    if (rendering == null && [overall, granularity, robustness].every(Number.isFinite)) {
      rendering = 2 * overall - (granularity + robustness) / 2;
    }
    return {row, overall, rendering, granularity, robustness};
  }

  function element(tag, className, text) {
    const node = document.createElement(tag);
    node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function label(name) {
    return name.replace(/ \(Omni-Base\)$/, '')
      .replace('LynnReal-', 'LynnReal-\n')
      .replace('MiniMax-', 'MiniMax-\n')
      .replace('-VACE', '-\nVACE')
      .replace('Seedance ', 'Seedance\n')
      .replace('PixRenderer', 'Pix\nRenderer')
      .replace('SolarRenderer', 'Solar\nRenderer')
      .replace('OmniWeaving', 'Omni\nWeaving');
  }

  function bar(entry, rank, key, percent) {
    const {row} = entry;
    const [logo, color] = styles[row.id] ?? [null, '#91a2c1'];
    const value = number.format(entry[key]);
    const link = element('a', 'score-column');
    link.href = '#result-' + encodeURIComponent(row.id);
    link.dataset.model = row.id;
    link.style.setProperty('--fill', color);
    link.style.setProperty('--height', percent);
    const approximate = key === 'rendering' && row.rendering == null;
    link.title = row.name + ' · ' + (approximate ? '≈ ' : '') + value;
    link.setAttribute('aria-label', rank + '. ' + link.title);

    const column = element('span', 'score-bar');
    column.append(element('span', 'score-value', (approximate ? '≈' : '') + value));
    const mark = element('span', 'score-logo');
    if (logo) {
      const image = new Image();
      image.alt = '';
      image.src = 'assets/logos/' + logo + '.webp';
      mark.append(image);
    } else {
      mark.textContent = row.name.charAt(0).toUpperCase();
    }
    column.append(mark);
    if (key === 'overall' && rank <= 3) {
      column.append(element('span', 'score-medal', rank));
      link.classList.add('podium');
    }
    link.append(column, element('span', 'score-label', label(row.name)));
    return link;
  }

  const entries = rows.map(scores);
  function chart(key, title) {
    const overall = key === 'overall';
    const ranked = entries.filter(item => Number.isFinite(item[key]))
      .sort((a, b) => b[key] - a[key] || b.overall - a.overall);
    if (!overall) ranked.splice(8);
    if (!ranked.length) return;

    const panel = element('section', overall ? 'score-panel overall-panel' : 'score-panel');
    const heading = element('h2', 'score-title', title);
    heading.id = 'chart-' + key;
    panel.setAttribute('aria-labelledby', heading.id);
    const viewport = element('div', 'score-viewport');
    const plot = element('div', 'score-plot');
    plot.style.setProperty('--count', ranked.length);

    const high = ranked[0][key];
    const low = ranked[ranked.length - 1][key];
    const range = Math.max(high - low, 1);
    const interval = Math.max(1, Math.ceil(range / 3));
    const floor = Math.floor(low - Math.max(1, range * 0.28));
    const percent = value => (value - floor) / (high - floor) * 100 + '%';
    for (let value = floor; value <= high; value += interval) {
      const tick = element('span', 'score-tick');
      tick.append(element('span', 'score-axis-label', value));
      tick.style.setProperty('--level', percent(value));
      tick.setAttribute('aria-hidden', 'true');
      plot.append(tick);
    }
    ranked.forEach((item, index) => {
      plot.append(bar(item, index + 1, key, percent(item[key])));
    });
    if (!overall) {
      const tab = key === 'robustness' ? 'conflict' : key;
      plot.addEventListener('click', event => {
        if (event.target.closest('.score-column')) {
          document.querySelector(`[data-metrics="${tab}"]`).click();
        }
      });
    }
    viewport.append(plot);
    panel.append(heading, viewport);
    figure.querySelector('.score-charts').append(panel);
  }

  chart('overall', 'WorldDraft Overall');
  chart('rendering', 'Rendering Performance');
  chart('granularity', 'Granularity Gains');
  chart('robustness', 'Conflict Robustness');
  figure.hidden = false;

  // Follow the same model across rankings, including keyboard navigation.
  const columns = figure.querySelectorAll('.score-column');
  function highlight(id) {
    for (const column of columns) {
      column.classList.toggle('is-highlighted', column.dataset.model === id);
    }
  }
  for (const column of columns) {
    column.addEventListener('pointerenter', () => highlight(column.dataset.model));
    column.addEventListener('pointerleave', () => highlight(null));
    column.addEventListener('focus', () => highlight(column.dataset.model));
    column.addEventListener('blur', () => highlight(null));
  }
})();
