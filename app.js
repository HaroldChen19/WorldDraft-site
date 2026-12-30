/* Static, dependency-free WorldDraft exhibition. All paths are relative. */
(() => {
  'use strict';
  const data = window.WORLD_DRAFT;
  if (!data) return;
  const $ = selector => document.querySelector(selector);
  const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const params = new URLSearchParams(location.search);
  const state = {
    case: data.cases.some(c => c.id === params.get('case')) ? params.get('case') : 'A01',
    cell: data.cells.includes(params.get('cell')) ? params.get('cell') : 'P1_AN',
    view: params.get('view') === 'grid' ? 'grid' : 'models',
    model: data.models.some(m => m.id === params.get('model')) ? params.get('model') : 'lynnreal',
    metrics: 'rendering', sort: 'overall', ascending: false
  };
  const alignments = {AN:'Neutral', AA:'Aligned', AC:'Conflicting'};
  const polish = {P0:'Abstract', P1:'Simulation', P2:'Previs'};
  const symbols = cell => cell.split('_').map(s => `${s[0]}<sub>${s.slice(1)}</sub>`).join(' · ');
  const videoPath = (model, cell = state.cell) => `assets/videos/${state.case}/${model}/${cell}.mp4`;
  const posterPath = path => path.replace('/videos/', '/posters/').replace('.mp4', '.webp');
  let videos = [], playing = false, pending = false, generation = 0, animation = 0, seekTime = 0, master = null;
  const status = text => { $('#gallery-status').textContent = text; };

  const lazy = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) {
      loadSource(entry.target);
      lazy.unobserve(entry.target);
    }
  }, {rootMargin:'250px'}) : null;

  function loadSource(video) {
    if (!video.getAttribute('src') && video.dataset.src) {
      video.src = video.dataset.src;
      video.preload = 'metadata';
      video.load();
    }
  }
  function ready(video) {
    loadSource(video);
    if (video.readyState >= 1) return Promise.resolve(true);
    if (video.error) return Promise.resolve(false);
    return new Promise(resolve => {
      let timer;
      const done = value => {
        clearTimeout(timer);
        video.removeEventListener('loadedmetadata', success);
        video.removeEventListener('error', failure);
        resolve(value);
      };
      const success = () => done(true), failure = () => done(false);
      video.addEventListener('loadedmetadata', success, {once:true});
      video.addEventListener('error', failure, {once:true});
      timer = setTimeout(failure, 15000);
    });
  }
  function updateClock(time) {
    seekTime = Math.max(0, Math.min(5, Number(time) || 0));
    $('#timeline').value = seekTime;
    $('#time-label').textContent = `${seekTime.toFixed(1)} / 5.0 s`;
  }
  function seek(video, time) {
    if (video.readyState >= 1 && Number.isFinite(video.duration)) {
      video.currentTime = Math.max(0, Math.min(time, video.duration - .025));
    }
  }
  function pauseAll() {
    generation++;
    playing = false;
    pending = false;
    cancelAnimationFrame(animation);
    for (const video of videos) video.pause();
    $('#play-all').textContent = '▷ Play all';
    $('#play-all').disabled = false;
  }
  async function playAll() {
    if (playing || pending) { pauseAll(); return; }
    const token = ++generation;
    pending = true;
    $('#play-all').textContent = 'Loading…';
    $('#play-all').disabled = true;
    const loaded = await Promise.all(videos.map(ready));
    if (token !== generation) return;
    const active = videos.filter((v, i) => loaded[i]);
    if (!active.length) {
      pauseAll();
      status('Videos could not load. Check that the assets directory is available.');
      return;
    }
    if (seekTime >= 4.95) updateClock(0);
    active.forEach(video => seek(video, seekTime));
    const results = await Promise.allSettled(active.map(v => v.play()));
    if (token !== generation) { active.forEach(v => v.pause()); return; }
    master = active.find((v, i) => results[i].status === 'fulfilled' && !v.paused);
    pending = false;
    $('#play-all').disabled = false;
    if (!master) { pauseAll(); status('Use the individual video controls to begin playback.'); return; }
    playing = true;
    $('#play-all').textContent = 'Ⅱ Pause all';
    status(`Playing ${active.length} videos.`);
    tick();
  }
  function tick() {
    if (!playing || !master) return;
    if (master.ended || master.currentTime >= Math.min(4.98, master.duration - .02)) {
      videos.forEach(v => { seek(v, 0); if (v.readyState >= 1) v.play().catch(() => {}); });
      updateClock(0);
    } else {
      const time = master.currentTime;
      updateClock(time);
      // Correct substantial drift without continuously interrupting decoding.
      videos.forEach(v => {
        if (v !== master && v.readyState >= 2 && !v.seeking && Math.abs(v.currentTime - time) > .28) seek(v, time);
      });
    }
    animation = requestAnimationFrame(tick);
  }
  function videoCard(id, name, cell, draft = false) {
    const path = videoPath(id, cell);
    return `<article class="video-card ${draft ? 'draft-card' : ''}"><div class="video-label"><span>${esc(name)}</span><span class="video-tag">${symbols(cell)}</span></div><div class="video-frame"><video data-src="${path}" poster="${posterPath(path)}" preload="none" muted playsinline controls aria-label="${esc(state.case + ' ' + name + ' ' + cell)}"></video><button class="expand-video" type="button" aria-label="Enlarge ${esc(name + ' ' + cell)}" title="Enlarge video">⛶</button></div></article>`;
  }
  function bindVideos() {
    videos = Array.from(document.querySelectorAll('#exhibition video'));
    videos.forEach(video => {
      video.muted = true;
      video.addEventListener('error', () => {
        const frame = video.parentElement;
        if (frame.querySelector('.video-error')) return;
        const message = document.createElement('div');
        message.className = 'video-error';
        message.innerHTML = `<p>Unable to load this clip.</p><a href="${video.dataset.src}" target="_blank" rel="noopener">Open video</a>`;
        frame.append(message);
        status('A video could not load. Its direct link is available on the card.');
      });
      video.addEventListener('dblclick', () => enlarge(video));
      video.parentElement.querySelector('.expand-video').addEventListener('click', () => enlarge(video));
      if (lazy) lazy.observe(video); else loadSource(video);
    });
  }
  async function enlarge(video) {
    loadSource(video);
    try {
      if (video.parentElement.requestFullscreen) await video.parentElement.requestFullscreen();
      else if (video.webkitEnterFullscreen) video.webkitEnterFullscreen();
      else window.open(video.dataset.src, '_blank', 'noopener');
    } catch { window.open(video.dataset.src, '_blank', 'noopener'); }
  }
  function saveState() {
    const url = new URL(location.href);
    for (const key of ['case','cell','view','model']) url.searchParams.set(key, state[key]);
    try { history.replaceState(null, '', url); } catch { /* file:// previews remain usable. */ }
  }
  function renderGallery() {
    pauseAll();
    if (lazy) lazy.disconnect();
    for (const video of videos) { video.removeAttribute('src'); video.load(); }
    updateClock(0);
    const selectedCase = data.cases.find(c => c.id === state.case);
    $('#case-category').textContent = selectedCase.category;
    $('#case-title').textContent = `${selectedCase.id} · ${selectedCase.title}`;
    let prompt = esc(selectedCase.target_prompt);
    // One regex pass prevents nested highlights when phrases overlap.
    const phrases = [...selectedCase.highlight_phrases].sort((a,b) => b.length - a.length).map(p => esc(p).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    prompt = prompt.replace(new RegExp(phrases.join('|'), 'g'), match => `<mark>${match}</mark>`);
    $('#prompt-text').innerHTML = prompt;
    document.querySelectorAll('[data-case]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.case === state.case)));
    const [p,a] = state.cell.split('_');
    document.querySelectorAll('[data-p]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.p === p)));
    document.querySelectorAll('[data-a]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.a === a)));
    const grid = state.view === 'grid';
    $('#view-models').setAttribute('aria-pressed', String(!grid));
    $('#view-grid').setAttribute('aria-pressed', String(grid));
    $('#condition-controls').hidden = grid;
    $('#model-control').hidden = !grid;
    $('#draft-preview').hidden = grid;
    $('#model-select').value = state.model;
    $('.case-context').classList.toggle('grid-context', grid);
    $('#video-gallery').classList.toggle('grid-view', grid);
    if (!grid) {
      $('#draft-preview').innerHTML = videoCard('draft', 'Input draft', state.cell, true);
      $('#video-gallery').innerHTML = data.models.map(m => videoCard(m.id, m.name, state.cell)).join('');
      $('#view-label').innerHTML = `${symbols(state.cell)} &nbsp; / &nbsp; 12 models`;
    } else {
      $('#draft-preview').innerHTML = '';
      const model = data.models.find(m => m.id === state.model);
      let html = '<div class="grid-column-headings"><div></div>' + Object.entries(alignments).map(([a,label]) => `<div>A<sub>${a[1]}</sub><span>${label}</span></div>`).join('') + '</div>';
      for (const [p,label] of Object.entries(polish)) {
        html += `<div class="grid-row"><div class="grid-row-label">P<sub>${p[1]}</sub><span>${label}</span></div>`;
        for (const [a,alignment] of Object.entries(alignments)) {
          const cell = `${p}_${a}`;
          html += `<div class="grid-pair"><div class="mobile-cell-label">${symbols(cell)} · ${alignment}</div>${videoCard('draft','Draft',cell,true)}${videoCard(model.id,model.name,cell)}</div>`;
        }
        html += '</div>';
      }
      $('#video-gallery').innerHTML = html;
      $('#view-label').textContent = `${model.name} / 9 conditions`;
    }
    bindVideos();
    saveState();
    status(`${selectedCase.id}: ${grid ? 'nine draft and model pairs for ' + data.models.find(m => m.id === state.model).name : 'draft and twelve models at ' + state.cell}.`);
  }

  const groups = {
    rendering: ['preservation','realization','quality','persistence'],
    granularity: ['structure','appearance','binding'],
    conflict: ['adherence','retention','penalty','leakage']
  };
  const scope = {
    rendering:'Full 3 × 3 grid · World preservation, target realization, visual quality, and appearance persistence.',
    granularity:'P<sub>0</sub> → P<sub>2</sub> under A<sub>N</sub> · Signed changes in preservation, realization, and persistence (percentage points).',
    conflict:'P<sub>1</sub>, A<sub>C</sub> · Adherence and retention under conflict; Penalty compares aligned and conflicting conditions.',
    all:'Rendering covers the full grid. Gains compare P<sub>0</sub> and P<sub>2</sub> under A<sub>N</sub>. Conflict is measured at P<sub>1</sub>.'
  };
  const descending = key => !['penalty','leakage','name'].includes(key);
  const metricLabel = key => key[0].toUpperCase() + key.slice(1);
  const compactTable = matchMedia('(max-width: 860px)');
  function renderTable() {
    const metrics = state.metrics === 'all' ? Object.values(groups).flat() : groups[state.metrics];
    // Keep the score visible next to the model on phones, before horizontal scrolling.
    const columns = compactTable.matches ? ['name', 'overall', ...metrics] : ['name', ...metrics, 'overall'];
    const sorted = [...data.leaderboard].sort((a,b) => {
      const left = a[state.sort], right = b[state.sort];
      if (left == null || right == null) {
        if (left == null && right == null) return b.overall - a.overall;
        return left == null ? 1 : -1;
      }
      const cmp = state.sort === 'name' ? left.localeCompare(right) : left - right;
      return (state.ascending ? cmp : -cmp) || b.overall - a.overall;
    });
    const rank = [...data.leaderboard].sort((a,b) => b.overall-a.overall).map(m => m.id);
    const best = {};
    columns.filter(k => k !== 'name').forEach(k => {
      const scores = data.leaderboard.map(m => m[k]).filter(Number.isFinite);
      best[k] = [...new Set(scores)].sort((a,b) => descending(k) ? b-a : a-b).slice(0,2);
    });
    $('#results-table thead').innerHTML = '<tr>' + columns.map(k => `<th scope="col" aria-sort="${state.sort === k ? (state.ascending ? 'ascending' : 'descending') : 'none'}"><button type="button" data-sort="${k}">${k === 'name' ? 'Model' : metricLabel(k) + ' ' + (descending(k) ? '↑' : '↓')}${state.sort === k ? `<span class="sort-mark">${state.ascending ? '▲' : '▼'}</span>` : ''}</button></th>`).join('') + '</tr>';
    $('#results-table tbody').innerHTML = sorted.map(m => `<tr id="result-${esc(m.id)}">` + columns.map(k => {
      if (k === 'name') {
        const source = m.author_reported_source ? ` · <a href="${esc(m.author_reported_source)}">Author-reported</a>` : '';
        const details = m.size === '-' ? esc(m.type) : `${esc(m.size)} · ${esc(m.type)}`;
        return `<td><span class="rank">${rank.indexOf(m.id)+1}</span>${esc(m.name)}<span class="model-size">${details}${source}</span></td>`;
      }
      const value = m[k];
      if (!Number.isFinite(value)) return '<td title="Not reported">—</td>';
      const cls = [k === 'overall' ? 'overall' : '', value === best[k][0] ? 'best' : value === best[k][1] ? 'second' : ''].filter(Boolean).join(' ');
      const formatted = (groups.granularity.includes(k) && value > 0 ? '+' : '') + value.toFixed(2);
      return `<td class="${cls}">${formatted}</td>`;
    }).join('') + '</tr>').join('');
    $('#table-scope').innerHTML = scope[state.metrics];
    document.querySelectorAll('[data-metrics]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.metrics === state.metrics)));
  }

  $('#case-tabs').innerHTML = data.cases.map(c => `<button type="button" class="case-tab" data-case="${c.id}" aria-label="${esc(c.id + ': ' + c.title + ', ' + c.category)}" aria-pressed="false"><img src="assets/posters/${c.id}/draft/P1_AA.webp" width="416" height="240" loading="lazy" alt=""><strong>${c.id}</strong><span>${esc(c.title)}</span></button>`).join('');
  $('#model-select').innerHTML = data.models.map(m => `<option value="${m.id}">${esc(m.name)}</option>`).join('');
  $('#case-tabs').addEventListener('click', e => { const b=e.target.closest('[data-case]'); if(b){state.case=b.dataset.case;renderGallery();} });
  $('#polish-controls').addEventListener('click', e => { const b=e.target.closest('[data-p]'); if(b){state.cell=b.dataset.p+'_'+state.cell.split('_')[1];renderGallery();} });
  $('#alignment-controls').addEventListener('click', e => { const b=e.target.closest('[data-a]'); if(b){state.cell=state.cell.split('_')[0]+'_'+b.dataset.a;renderGallery();} });
  $('#view-models').addEventListener('click', () => {state.view='models';renderGallery();});
  $('#view-grid').addEventListener('click', () => {state.view='grid';renderGallery();});
  $('#model-select').addEventListener('change', e => {state.model=e.target.value;renderGallery();});
  $('#play-all').addEventListener('click', playAll);
  $('#restart').addEventListener('click', () => { pauseAll();updateClock(0);videos.forEach(v => seek(v,0)); });
  $('#timeline').addEventListener('input', e => {updateClock(e.target.value);videos.forEach(v => seek(v,seekTime));});
  document.addEventListener('visibilitychange', () => {if(document.hidden)pauseAll();});
  window.addEventListener('pagehide', pauseAll);
  compactTable.addEventListener('change', renderTable);
  $('#metric-tabs').addEventListener('click', e => {const b=e.target.closest('[data-metrics]');if(b){state.metrics=b.dataset.metrics;state.sort='overall';state.ascending=false;renderTable();}});
  $('#results-table thead').addEventListener('click', e => {const b=e.target.closest('[data-sort]');if(b){const k=b.dataset.sort;state.ascending=state.sort===k?!state.ascending:!descending(k);state.sort=k;renderTable();}});
  $('#copy-citation').addEventListener('click', async () => {
    const text = $('#bibtex').textContent;
    try {
      await navigator.clipboard.writeText(text);
      $('#copy-citation').textContent='Copied';$('#copy-status').textContent='BibTeX copied to clipboard.';
      setTimeout(() => {$('#copy-citation').textContent='Copy BibTeX';},2000);
    } catch {
      const selection=window.getSelection(), range=document.createRange();range.selectNodeContents($('#bibtex'));selection.removeAllRanges();selection.addRange(range);
      $('#copy-status').textContent='Citation selected. Press Ctrl+C or Command+C to copy.';
      $('#copy-citation').textContent='Selected — copy';
    }
  });
  // Keep the download in sync with the live rows even between static CSV exports.
  const fields = ['name', 'size', 'type', ...Object.values(groups).flat(), 'overall', 'author_reported_source'];
  const csvField = value => {
    const text = String(value ?? '');
    return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
  };
  const csvRows = data.leaderboard.map(row => fields.map(key => csvField(row[key])).join(','));
  const csv = [fields.join(','), ...csvRows, ''].join('\n');
  const download = $('#leaderboard a[download]');
  download.download = 'table1.csv';
  download.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  $('#leaderboard-count').textContent = `${data.leaderboard.length} model entries`;
  renderGallery();
  renderTable();
})();
