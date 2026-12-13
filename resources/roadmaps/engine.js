(() => {
  const dataEl = document.getElementById('roadmap-data');
  if (!dataEl) return;

  const DATA = JSON.parse(dataEl.textContent);
  const ROADMAP_ID = DATA.meta.id;
  const STORAGE_KEY = `mastery-roadmap::${ROADMAP_ID}`;
  const THEME_KEY = 'mastery-roadmap::theme';
  const REGISTRY = window.ROADMAP_REGISTRY || [
    {
      id: ROADMAP_ID,
      title: DATA.meta.shortTitle || DATA.meta.title,
      subtitle: DATA.meta.subtitle,
      icon: DATA.meta.icon || '◈',
      color: '#2563eb',
      file: `${ROADMAP_ID}.html`
    }
  ];

  // Inject shell markup so each roadmap HTML stays minimal and data-focused
  const appRoot = document.getElementById('app');
  appRoot.innerHTML = `
    <header class="topbar">
      <div class="container topbar-inner">
        <div class="topbar-left">
          <a class="brand" href="../index.html" title="Ver todos os roadmaps">
            <span class="brand-mark" aria-hidden="true">${esc(DATA.meta.icon || '◈')}</span>
            <span>mastery-roadmap</span>
          </a>
          <nav class="roadmap-switcher" id="roadmap-switcher" aria-label="Menu de Roadmaps"></nav>
        </div>
        <div class="topbar-actions">
          <button class="btn" id="btn-export" type="button" title="Exportar progresso em JSON">Exportar</button>
          <button class="btn" id="btn-import" type="button" title="Importar progresso JSON">Importar</button>
          <input type="file" id="file-import" accept="application/json" hidden />
          <button class="btn btn-ghost" id="btn-reset" type="button" title="Resetar progresso deste roadmap">Resetar</button>
          <button class="btn btn-icon" id="btn-theme" type="button" aria-label="Alternar tema" title="Alternar tema claro/escuro">◐</button>
        </div>
      </div>
    </header>

    <section class="hero">
      <div class="container hero-grid">
        <div>
          <div class="hero-eyebrow" id="hero-domain"></div>
          <h1 id="hero-title"></h1>
          <p class="hero-subtitle" id="hero-subtitle"></p>
          <div class="hero-metrics" id="hero-metrics"></div>
        </div>
        <aside class="dashboard-card" aria-label="Seu progresso">
          <div class="progress-header">
            <span class="progress-label">Progresso Geral</span>
            <span class="progress-pct" id="overall-pct">0%</span>
          </div>
          <div class="progress-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" id="overall-bar-wrap">
            <div class="progress-fill" id="overall-bar"></div>
          </div>
          <div class="progress-stats">
            <div class="stat-box"><strong id="stat-done">0 / 0</strong>Concluídos</div>
            <div class="stat-box"><strong id="stat-inprog">0</strong>Em progresso</div>
            <div class="stat-box"><strong id="stat-hours">0h</strong>Restantes</div>
          </div>
          <div class="next-step-box">
            <div class="next-step-info">
              <div class="next-step-kicker">Próximo passo recomendado</div>
              <div class="next-step-title" id="next-step-title">—</div>
            </div>
            <button class="btn btn-primary" id="btn-open-next" type="button">Estudar</button>
          </div>
        </aside>
      </div>
    </section>

    <div class="controls-bar" id="controls-bar">
      <div class="container">
        <div class="controls-inner">
          <div class="sticky-menu-wrap" id="sticky-menu-wrap">
            <button class="sticky-menu-btn" id="sticky-menu-btn" type="button" aria-haspopup="true" aria-expanded="false" aria-controls="sticky-menu-dropdown" title="Abrir lista de roadmaps">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true">
                <line x1="3" y1="6" x2="21" y2="6"></line>
                <line x1="3" y1="12" x2="21" y2="12"></line>
                <line x1="3" y1="18" x2="21" y2="18"></line>
              </svg>
              <span>${esc(DATA.meta.shortTitle || 'Roadmaps')}</span>
            </button>
            <div class="sticky-menu-dropdown" id="sticky-menu-dropdown" role="menu"></div>
          </div>

          <div class="search-wrap">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <circle cx="11" cy="11" r="8"></circle>
              <path d="m21 21-4.3-4.3"></path>
            </svg>
            <input class="search-input" id="search-input" type="search" placeholder="Buscar tópico, conceito ou subtópico..." aria-label="Buscar no roadmap" />
          </div>
          <div class="filter-group" role="group" aria-label="Filtrar por status">
            <button class="filter-pill active" data-filter-status="all" type="button">Todos</button>
            <button class="filter-pill" data-filter-status="todo" type="button">Pendentes</button>
            <button class="filter-pill" data-filter-status="in_progress" type="button">Em progresso</button>
            <button class="filter-pill" data-filter-status="done" type="button">Concluídos</button>
          </div>
          <div class="filter-group" role="group" aria-label="Filtrar por prioridade">
            <button class="filter-pill active" data-filter-priority="all" type="button">Todas prioridades</button>
            <button class="filter-pill" data-filter-priority="core" type="button">Essenciais</button>
            <button class="filter-pill" data-filter-priority="recommended" type="button">Recomendados</button>
            <button class="filter-pill" data-filter-priority="optional" type="button">Especializações</button>
          </div>
        </div>
        <div class="tier-nav">
          <nav class="tier-nav-pills" id="tier-nav" aria-label="Navegação por fases"></nav>
          <div class="legend-inline" aria-hidden="true">
            <span class="legend-item"><span class="legend-swatch" style="background:var(--line-default)"></span>Caminho</span>
            <span class="legend-item"><span class="legend-swatch" style="background:var(--success)"></span>Concluído</span>
            <span class="legend-item"><span class="legend-swatch" style="background:var(--cross)"></span>Conexão entre roadmaps</span>
          </div>
        </div>
      </div>
    </div>

    <main class="container roadmap-main">
      <div class="roadmap-canvas" id="roadmap-canvas">
        <svg class="connections-svg" id="connections-svg" aria-hidden="true"></svg>
        <div class="tiers-flow" id="roadmap-root"></div>
      </div>
    </main>

    <footer class="container footer">
      <span>Progresso salvo automaticamente no navegador (<code>localStorage</code>) e sincronizado com conexões entre roadmaps.</span>
      <span>Passe o mouse em um tópico para iluminar seu caminho e bifurcações.</span>
    </footer>

    <dialog class="drawer" id="node-drawer" aria-labelledby="drawer-title">
      <div class="drawer-header">
        <div>
          <div class="drawer-kicker" id="drawer-kicker"></div>
          <h2 class="drawer-title" id="drawer-title"></h2>
        </div>
        <button class="btn btn-icon" id="drawer-close" type="button" aria-label="Fechar painel">✕</button>
      </div>
      <div class="drawer-body" id="drawer-body"></div>
    </dialog>

    <div class="toast" id="toast" role="status" aria-live="polite"></div>
  `;

  // Index all nodes from rows and specialization tracks
  const nodeMap = new Map();
  const unlocksMap = new Map();
  const tierByNode = new Map();
  const sectionByNode = new Map();
  const allNodes = [];

  function registerNode(node, tier, sectionTitle) {
    nodeMap.set(node.id, node);
    unlocksMap.set(node.id, []);
    tierByNode.set(node.id, tier);
    sectionByNode.set(node.id, sectionTitle);
    allNodes.push(node);
  }

  DATA.tiers.forEach((tier) => {
    (tier.rows || []).forEach((row) => {
      if (row.type === 'tracks') {
        (row.tracks || []).forEach((track) => {
          (track.nodes || []).forEach((n) => registerNode(n, tier, track.title));
        });
      } else {
        (row.nodes || []).forEach((n) => registerNode(n, tier, row.label || tier.name));
      }
    });
  });

  allNodes.forEach((node) => {
    (node.prereqs || []).forEach((pid) => {
      if (unlocksMap.has(pid)) unlocksMap.get(pid).push(node.id);
    });
  });

  // State management
  function defaultState() {
    return { status: {}, checklist: {}, milestones: {}, notes: {} };
  }

  let state = loadState(STORAGE_KEY);
  let filters = { search: '', status: 'all', priority: 'all' };
  let activeNodeId = null;

  function loadState(key) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return defaultState();
      return { ...defaultState(), ...JSON.parse(raw) };
    } catch {
      return defaultState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      // Save quick summary so other roadmaps & hub can display live progress
      const done = allNodes.filter((n) => getStatus(n.id) === 'done').length;
      const activeTotal = allNodes.filter((n) => getStatus(n.id) !== 'skipped').length || 1;
      localStorage.setItem(
        `mastery-roadmap-meta::${ROADMAP_ID}`,
        JSON.stringify({ done, total: activeTotal, pct: Math.round((done / activeTotal) * 100) })
      );
    } catch {
      showToast('Não foi possível salvar no navegador.');
    }
  }

  function getExternalNodeStatus(roadmapId, nodeId) {
    const ext = loadState(`mastery-roadmap::${roadmapId}`);
    return (ext.status && ext.status[nodeId]) || 'todo';
  }

  function getRegistryEntry(roadmapId) {
    return REGISTRY.find((r) => r.id === roadmapId) || null;
  }

  function getStatus(nodeId) {
    return state.status[nodeId] || 'todo';
  }

  function setStatus(nodeId, nextStatus) {
    if (nextStatus === 'todo') delete state.status[nodeId];
    else state.status[nodeId] = nextStatus;
    saveState();
    renderAll();
    if (activeNodeId === nodeId) renderDrawer(nodeId);
  }

  function cycleStatus(nodeId) {
    const order = ['todo', 'in_progress', 'done'];
    const idx = order.indexOf(getStatus(nodeId));
    setStatus(nodeId, order[(idx + 1) % order.length]);
  }

  function getMissingPrereqs(node) {
    return (node.prereqs || []).filter((pid) => {
      const s = getStatus(pid);
      return s !== 'done' && s !== 'skipped';
    });
  }

  function getRecommendedNextNode() {
    const inProg = allNodes.find((n) => getStatus(n.id) === 'in_progress');
    if (inProg) return inProg;
    const unlockedCore = allNodes.find(
      (n) => getStatus(n.id) === 'todo' && n.priority === 'core' && getMissingPrereqs(n).length === 0
    );
    if (unlockedCore) return unlockedCore;
    const unlockedAny = allNodes.find(
      (n) => getStatus(n.id) === 'todo' && getMissingPrereqs(n).length === 0
    );
    return unlockedAny || allNodes.find((n) => getStatus(n.id) === 'todo') || null;
  }

  function getChecklistProgress(node) {
    const total = (node.checklist || []).length;
    if (!total) return { checked: 0, total: 0 };
    let checked = 0;
    for (let i = 0; i < total; i++) {
      if (state.checklist[`${node.id}::${i}`]) checked++;
    }
    return { checked, total };
  }

  // Theme
  function initTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    document.documentElement.setAttribute('data-theme', saved || (prefersDark ? 'dark' : 'light'));
  }

  function toggleTheme() {
    const cur = document.documentElement.getAttribute('data-theme') || 'light';
    const next = cur === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem(THEME_KEY, next);
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }

  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function priorityLabel(p) {
    if (p === 'core') return 'Essencial';
    if (p === 'recommended') return 'Recomendado';
    return 'Especialização';
  }

  function relationLabel(rel) {
    if (rel === 'prereq') return 'Base em';
    if (rel === 'applies_to') return 'Aplicado em';
    return 'Conecta com';
  }

  function statusIcon(s) {
    if (s === 'done') return '✓';
    if (s === 'in_progress') return '●';
    if (s === 'skipped') return '–';
    return '';
  }

  // Render Switcher Menu (topbar + sticky hamburger dropdown)
  function renderSwitcher() {
    const nav = document.getElementById('roadmap-switcher');
    const dropdown = document.getElementById('sticky-menu-dropdown');

    nav.innerHTML = REGISTRY.map((entry) => {
      const isActive = entry.id === ROADMAP_ID;
      let pct = 0;
      try {
        const metaRaw = localStorage.getItem(`mastery-roadmap-meta::${entry.id}`);
        if (metaRaw) pct = JSON.parse(metaRaw).pct || 0;
      } catch {}
      return `
        <a class="switcher-item ${isActive ? 'active' : ''}" href="${esc(entry.file)}" ${isActive ? 'aria-current="page"' : ''}>
          <span class="switcher-icon" aria-hidden="true">${esc(entry.icon)}</span>
          <span>${esc(entry.title)}</span>
          ${pct > 0 ? `<span class="switcher-pct">${pct}%</span>` : ''}
        </a>
      `;
    }).join('');

    if (dropdown) {
      const itemsHtml = REGISTRY.map((entry) => {
        const isActive = entry.id === ROADMAP_ID;
        let pct = 0;
        try {
          const metaRaw = localStorage.getItem(`mastery-roadmap-meta::${entry.id}`);
          if (metaRaw) pct = JSON.parse(metaRaw).pct || 0;
        } catch {}
        return `
          <a class="sticky-menu-item ${isActive ? 'active' : ''}" role="menuitem" href="${esc(entry.file)}" ${isActive ? 'aria-current="page"' : ''}>
            <span class="sticky-menu-icon" style="background:${esc(entry.color || 'var(--accent)')}" aria-hidden="true">${esc(entry.icon)}</span>
            <span class="sticky-menu-meta">
              <div class="sticky-menu-title">${esc(entry.title)}</div>
              <div class="sticky-menu-sub">${esc(entry.subtitle || '')}</div>
            </span>
            <span class="switcher-pct">${pct}%</span>
          </a>
        `;
      }).join('');

      dropdown.innerHTML = `
        <div class="sticky-menu-header">Roadmaps disponíveis</div>
        ${itemsHtml}
        <div class="sticky-menu-divider"></div>
        <a class="sticky-menu-hub" role="menuitem" href="../index.html">
          <span>Ver todos no Hub</span>
          <span aria-hidden="true">↗</span>
        </a>
      `;
    }
  }

  function renderHeaderAndStats() {
    document.getElementById('hero-domain').textContent = DATA.meta.domain;
    document.getElementById('hero-title').textContent = DATA.meta.title;
    document.getElementById('hero-subtitle').textContent = DATA.meta.subtitle;

    const totalHours = allNodes.reduce((acc, n) => acc + (n.estimatedHours || 0), 0);
    const coreCount = allNodes.filter((n) => n.priority === 'core').length;
    const crossCount = allNodes.reduce((acc, n) => acc + (n.crossLinks ? n.crossLinks.length : 0), 0);

    document.getElementById('hero-metrics').innerHTML = `
      <span class="hero-metric"><strong>${DATA.tiers.length}</strong> fases</span>
      <span class="hero-metric"><strong>${allNodes.length}</strong> tópicos (${coreCount} essenciais)</span>
      <span class="hero-metric"><strong>~${totalHours}h</strong> estimadas</span>
      ${crossCount ? `<span class="hero-metric"><strong>${crossCount}</strong> conexões com outros roadmaps</span>` : ''}
    `;

    const doneNodes = allNodes.filter((n) => getStatus(n.id) === 'done');
    const inProgNodes = allNodes.filter((n) => getStatus(n.id) === 'in_progress');
    const activeTotal = allNodes.filter((n) => getStatus(n.id) !== 'skipped').length || 1;
    const pct = Math.round((doneNodes.length / activeTotal) * 100);
    const remainingHours = allNodes
      .filter((n) => {
        const s = getStatus(n.id);
        return s !== 'done' && s !== 'skipped';
      })
      .reduce((acc, n) => acc + (n.estimatedHours || 0), 0);

    document.getElementById('overall-pct').textContent = `${pct}%`;
    document.getElementById('overall-bar').style.width = `${pct}%`;
    document.getElementById('overall-bar-wrap').setAttribute('aria-valuenow', String(pct));
    document.getElementById('stat-done').textContent = `${doneNodes.length} / ${activeTotal}`;
    document.getElementById('stat-inprog').textContent = String(inProgNodes.length);
    document.getElementById('stat-hours').textContent = `${remainingHours}h`;

    const nextNode = getRecommendedNextNode();
    const nextTitleEl = document.getElementById('next-step-title');
    const nextBtn = document.getElementById('btn-open-next');
    if (nextNode) {
      nextTitleEl.textContent = nextNode.title;
      nextBtn.disabled = false;
      nextBtn.textContent = getStatus(nextNode.id) === 'in_progress' ? 'Continuar' : 'Estudar';
      nextBtn.onclick = () => openDrawer(nextNode.id);
    } else {
      nextTitleEl.textContent = 'Todos os tópicos concluídos!';
      nextBtn.disabled = true;
      nextBtn.textContent = 'Concluído';
    }
  }

  function getTierNodes(tier) {
    const list = [];
    (tier.rows || []).forEach((row) => {
      if (row.type === 'tracks') {
        (row.tracks || []).forEach((t) => list.push(...(t.nodes || [])));
      } else {
        list.push(...(row.nodes || []));
      }
    });
    return list;
  }

  function renderTierNav() {
    const nav = document.getElementById('tier-nav');
    nav.innerHTML = DATA.tiers.map((tier) => {
      const nodes = getTierNodes(tier);
      const done = nodes.filter((n) => getStatus(n.id) === 'done').length;
      return `
        <a class="tier-chip" href="#${esc(tier.id)}">
          <span class="tier-dot" style="background: var(${tier.colorVar})"></span>
          <span>${tier.number}. ${esc(tier.level)}</span>
          <span class="tier-chip-count">${done}/${nodes.length}</span>
        </a>
      `;
    }).join('');
  }

  function matchesFilters(node) {
    const st = getStatus(node.id);
    if (filters.status !== 'all' && st !== filters.status) return false;
    if (filters.priority !== 'all' && node.priority !== filters.priority) return false;
    if (filters.search) {
      const q = filters.search.toLowerCase();
      const hay = [
        node.title,
        node.why,
        ...(node.checklist || []),
        ...(node.pitfalls || []),
        ...(node.crossLinks || []).map((c) => c.label)
      ].join(' ').toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  }

  function renderNodeCard(node, recommendedNext) {
    const st = getStatus(node.id);
    const missing = getMissingPrereqs(node);
    const cl = getChecklistProgress(node);
    const clPct = cl.total ? Math.round((cl.checked / cl.total) * 100) : 0;
    const isNext = recommendedNext && recommendedNext.id === node.id;

    const crossHtml = (node.crossLinks || []).length ? `
      <div class="cross-badges">
        ${node.crossLinks.map((link) => {
          const reg = getRegistryEntry(link.roadmapId);
          const extStatus = getExternalNodeStatus(link.roadmapId, link.nodeId);
          const isDone = extStatus === 'done';
          const href = reg ? `${reg.file}#node=${encodeURIComponent(link.nodeId)}` : '#';
          const icon = reg ? reg.icon : '⇄';
          return `
            <a class="cross-pill ${isDone ? 'is-done' : ''}" href="${esc(href)}" data-cross-link="1" title="${esc(relationLabel(link.relation))} ${esc(reg ? reg.title : link.roadmapId)}: ${esc(link.label)}">
              <span>${isDone ? '✓' : '⇄'}</span>
              <span>${esc(icon)} ${esc(link.label)}</span>
            </a>
          `;
        }).join('')}
      </div>
    ` : '';

    return `
      <article
        class="node-card status-${st} ${isNext ? 'is-recommended-next' : ''}"
        data-node-id="${esc(node.id)}"
        tabindex="0"
        role="button"
        aria-label="Abrir detalhes de ${esc(node.title)}"
      >
        <div class="node-top">
          <button
            type="button"
            class="status-toggle"
            data-status="${st}"
            data-toggle-node="${esc(node.id)}"
            title="Alternar status rapidamente"
            aria-label="Alternar status de ${esc(node.title)}"
          >${statusIcon(st)}</button>
          <div class="node-title-wrap">
            <h3 class="node-title">${esc(node.title)}</h3>
            <p class="node-why">${esc(node.why)}</p>
          </div>
        </div>

        ${cl.total > 0 ? `
          <div class="node-checklist-mini">
            <div class="mini-bar"><div class="mini-bar-fill" style="width:${clPct}%"></div></div>
            <span>${cl.checked}/${cl.total}</span>
          </div>
        ` : ''}

        <div class="node-meta">
          <span class="pill pill-${node.priority}">${priorityLabel(node.priority)}</span>
          <span class="pill pill-hours">~${node.estimatedHours}h</span>
          ${isNext ? `<span class="pill pill-next">Próximo</span>` : ''}
          ${missing.length > 0 && st === 'todo' ? `<span class="pill pill-locked">${missing.length} pré-req.</span>` : ''}
        </div>

        ${crossHtml}
      </article>
    `;
  }

  function renderRoadmap() {
    const root = document.getElementById('roadmap-root');
    const recommendedNext = getRecommendedNextNode();
    let totalVisible = 0;

    const html = DATA.tiers.map((tier) => {
      const tierNodes = getTierNodes(tier);
      const tierDone = tierNodes.filter((n) => getStatus(n.id) === 'done').length;
      const tierHours = tierNodes.reduce((acc, n) => acc + (n.estimatedHours || 0), 0);
      const tierPct = tierNodes.length ? Math.round((tierDone / tierNodes.length) * 100) : 0;

      const rowsHtml = (tier.rows || []).map((row) => {
        if (row.type === 'tracks') {
          const tracksHtml = (row.tracks || []).map((track) => {
            const visible = (track.nodes || []).filter(matchesFilters);
            totalVisible += visible.length;
            if (!visible.length) return '';
            return `
              <div class="track-column">
                <div class="track-badge">${esc(track.title)}</div>
                ${visible.map((n) => renderNodeCard(n, recommendedNext)).join('')}
              </div>
            `;
          }).filter(Boolean).join('');

          if (!tracksHtml) return '';
          return `
            <div class="path-row-block">
              ${row.label ? `<div class="row-label">⑂ ${esc(row.label)}</div>` : ''}
              <div class="path-row is-tracks">${tracksHtml}</div>
            </div>
          `;
        }

        const visible = (row.nodes || []).filter(matchesFilters);
        totalVisible += visible.length;
        if (!visible.length) return '';
        return `
          <div class="path-row-block">
            ${row.label ? `<div class="row-label">${esc(row.label)}</div>` : ''}
            <div class="path-row">${visible.map((n) => renderNodeCard(n, recommendedNext)).join('')}</div>
          </div>
        `;
      }).filter(Boolean).join('');

      if (!rowsHtml) return '';

      const ms = tier.milestone;
      const milestoneHtml = ms && !filters.search && filters.status === 'all' && filters.priority === 'all' ? `
        <div class="milestone-card">
          <div class="milestone-label">Marco de Maestria · Fase ${tier.number}</div>
          <h3 class="milestone-title">${esc(ms.title)}</h3>
          <p class="milestone-desc">${esc(ms.description)}</p>
          <ul class="milestone-criteria">
            ${ms.criteria.map((c, idx) => {
              const key = `${ms.id}::${idx}`;
              const checked = !!state.milestones[key];
              return `
                <li>
                  <input type="checkbox" data-milestone-key="${esc(key)}" ${checked ? 'checked' : ''} id="chk-${esc(key)}" />
                  <label for="chk-${esc(key)}">${esc(c)}</label>
                </li>
              `;
            }).join('')}
          </ul>
        </div>
      ` : '';

      return `
        <section
          class="tier-section"
          id="${esc(tier.id)}"
          style="--tier-color: var(${tier.colorVar}); --tier-soft: var(${tier.softVar});"
        >
          <div class="tier-header">
            <div>
              <div class="tier-badge-row">
                <span class="tier-badge">Fase ${tier.number} · ${esc(tier.level)}</span>
                <span class="tier-hours">~${tierHours}h estimadas</span>
              </div>
              <h2 class="tier-title">${esc(tier.name)}</h2>
              <p class="tier-tagline">${esc(tier.tagline)}</p>
            </div>
            <div class="tier-progress-box">
              <div class="tier-progress-text">${tierDone} de ${tierNodes.length} concluídos (${tierPct}%)</div>
              <div class="tier-progress-bar"><div class="tier-progress-fill" style="width:${tierPct}%"></div></div>
            </div>
          </div>

          <div class="path-rows">${rowsHtml}</div>
          ${milestoneHtml}
        </section>
      `;
    }).filter(Boolean).join('');

    if (!totalVisible) {
      root.innerHTML = `
        <div class="empty-state">
          <p><strong>Nenhum tópico encontrado com esses filtros.</strong></p>
          <button class="btn" id="btn-clear-filters" type="button">Limpar filtros</button>
        </div>
      `;
      document.getElementById('connections-svg').innerHTML = '';
      document.getElementById('btn-clear-filters').onclick = () => {
        filters = { search: '', status: 'all', priority: 'all' };
        document.getElementById('search-input').value = '';
        document.querySelectorAll('.filter-pill').forEach((b) => {
          const isAll = b.dataset.filterStatus === 'all' || b.dataset.filterPriority === 'all';
          b.classList.toggle('active', isAll);
        });
        renderRoadmap();
      };
      return;
    }

    root.innerHTML = html;
    attachCardInteractions();
    requestAnimationFrame(drawConnections);
  }

  // ===== SVG PATH GRAPH CONNECTIONS =====
  function drawConnections() {
    const canvas = document.getElementById('roadmap-canvas');
    const svg = document.getElementById('connections-svg');
    if (!canvas || !svg) return;

    const canvasRect = canvas.getBoundingClientRect();
    const width = canvas.scrollWidth;
    const height = canvas.scrollHeight;
    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    svg.setAttribute('width', String(width));
    svg.setAttribute('height', String(height));

    const elById = new Map();
    canvas.querySelectorAll('.node-card[data-node-id]').forEach((el) => {
      elById.set(el.dataset.nodeId, el);
    });

    const paths = [];
    const dots = [];

    allNodes.forEach((child) => {
      const childEl = elById.get(child.id);
      if (!childEl) return;
      const cRect = childEl.getBoundingClientRect();
      const x2 = cRect.left - canvasRect.left + cRect.width / 2;
      const y2 = cRect.top - canvasRect.top;

      (child.prereqs || []).forEach((pid) => {
        const parentEl = elById.get(pid);
        if (!parentEl) return;
        const pRect = parentEl.getBoundingClientRect();
        const x1 = pRect.left - canvasRect.left + pRect.width / 2;
        const y1 = pRect.bottom - canvasRect.top;

        const dy = Math.max(36, Math.abs(y2 - y1) * 0.48);
        const d = `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${x1.toFixed(1)} ${(y1 + dy).toFixed(1)}, ${x2.toFixed(1)} ${(y2 - dy).toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;

        const isCompleted = getStatus(pid) === 'done';
        const isOptional = child.priority === 'optional';
        const cls = `conn-path ${isCompleted ? 'is-completed' : ''} ${isOptional ? 'is-optional' : ''}`;

        paths.push(`<path class="${cls}" data-from="${esc(pid)}" data-to="${esc(child.id)}" d="${d}" />`);
        dots.push(`<circle class="conn-dot ${isCompleted ? 'is-completed' : ''}" data-from="${esc(pid)}" data-to="${esc(child.id)}" cx="${x1.toFixed(1)}" cy="${y1.toFixed(1)}" r="3.5" />`);
        dots.push(`<circle class="conn-dot ${isCompleted ? 'is-completed' : ''}" data-from="${esc(pid)}" data-to="${esc(child.id)}" cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="3.5" />`);
      });
    });

    svg.innerHTML = paths.join('') + dots.join('');
  }

  function highlightGraphForNode(nodeId) {
    const svg = document.getElementById('connections-svg');
    if (!svg) return;
    if (!nodeId) {
      svg.querySelectorAll('.conn-path, .conn-dot').forEach((el) => {
        el.classList.remove('is-dimmed', 'is-highlight-in', 'is-highlight-out');
      });
      document.querySelectorAll('.is-prereq-highlight, .is-unlocks-highlight').forEach((el) => {
        el.classList.remove('is-prereq-highlight', 'is-unlocks-highlight');
      });
      return;
    }

    const node = nodeMap.get(nodeId);
    if (!node) return;
    const prereqSet = new Set(node.prereqs || []);
    const unlockSet = new Set(unlocksMap.get(nodeId) || []);

    prereqSet.forEach((pid) => {
      const el = document.querySelector(`.node-card[data-node-id="${CSS.escape(pid)}"]`);
      if (el) el.classList.add('is-prereq-highlight');
    });
    unlockSet.forEach((uid) => {
      const el = document.querySelector(`.node-card[data-node-id="${CSS.escape(uid)}"]`);
      if (el) el.classList.add('is-unlocks-highlight');
    });

    svg.querySelectorAll('.conn-path, .conn-dot').forEach((el) => {
      const from = el.dataset.from;
      const to = el.dataset.to;
      if (to === nodeId && prereqSet.has(from)) {
        el.classList.add('is-highlight-in');
      } else if (from === nodeId && unlockSet.has(to)) {
        el.classList.add('is-highlight-out');
      } else {
        el.classList.add('is-dimmed');
      }
    });
  }

  function attachCardInteractions() {
    document.querySelectorAll('.node-card').forEach((card) => {
      const id = card.dataset.nodeId;

      card.addEventListener('mouseenter', () => highlightGraphForNode(id));
      card.addEventListener('mouseleave', () => highlightGraphForNode(null));

      card.addEventListener('click', (e) => {
        if (e.target.closest('[data-cross-link]')) {
          e.stopPropagation();
          return; // allow normal navigation to the other roadmap
        }
        const toggleBtn = e.target.closest('[data-toggle-node]');
        if (toggleBtn) {
          e.stopPropagation();
          cycleStatus(id);
          return;
        }
        openDrawer(id);
      });

      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          if (e.target.closest('button, a')) return;
          e.preventDefault();
          openDrawer(id);
        }
      });
    });

    document.querySelectorAll('[data-milestone-key]').forEach((chk) => {
      chk.addEventListener('change', (e) => {
        const key = e.target.dataset.milestoneKey;
        if (e.target.checked) state.milestones[key] = true;
        else delete state.milestones[key];
        saveState();
      });
    });
  }

  // ===== DRAWER =====
  const drawer = document.getElementById('node-drawer');

  function openDrawer(nodeId) {
    if (!nodeMap.has(nodeId)) return;
    activeNodeId = nodeId;
    renderDrawer(nodeId);
    if (!drawer.open) drawer.showModal();
  }

  function closeDrawer() {
    if (drawer.open) drawer.close();
    activeNodeId = null;
  }

  function renderDrawer(nodeId) {
    const node = nodeMap.get(nodeId);
    if (!node) return;
    const tier = tierByNode.get(nodeId);
    const secTitle = sectionByNode.get(nodeId);
    const st = getStatus(nodeId);
    const prereqs = (node.prereqs || []).map((pid) => nodeMap.get(pid)).filter(Boolean);
    const unlocks = (unlocksMap.get(nodeId) || []).map((uid) => nodeMap.get(uid)).filter(Boolean);

    document.getElementById('drawer-kicker').textContent =
      `Fase ${tier.number} (${tier.level}) · ${secTitle} · ~${node.estimatedHours}h`;
    document.getElementById('drawer-title').textContent = node.title;

    const body = document.getElementById('drawer-body');
    body.innerHTML = `
      <div class="drawer-section">
        <h3>Status do Tópico</h3>
        <div class="status-segmented" role="group" aria-label="Status do tópico">
          ${[
            ['todo', 'Não iniciado'],
            ['in_progress', 'Em progresso'],
            ['done', 'Concluído'],
            ['skipped', 'Pular']
          ].map(([val, label]) => `
            <button type="button" class="status-btn ${st === val ? 'active' : ''}" data-val="${val}">${label}</button>
          `).join('')}
        </div>
      </div>

      <div class="drawer-section">
        <h3>Por que isso importa</h3>
        <p class="drawer-prose">${esc(node.why)}</p>
      </div>

      <div class="drawer-section">
        <h3>Caminho neste Roadmap</h3>
        <div class="connections-grid">
          <div class="conn-box">
            <div class="conn-box-title">Pré-requisitos</div>
            <div class="conn-chips">
              ${prereqs.length ? prereqs.map((p) => {
                const done = getStatus(p.id) === 'done';
                return `<button type="button" class="conn-chip ${done ? 'is-done' : ''}" data-jump="${esc(p.id)}">${done ? '✓' : '○'} ${esc(p.title)}</button>`;
              }).join('') : '<span class="drawer-prose" style="font-size:0.8rem">Ponto de partida</span>'}
            </div>
          </div>
          <div class="conn-box">
            <div class="conn-box-title">Desbloqueia</div>
            <div class="conn-chips">
              ${unlocks.length ? unlocks.map((u) => {
                const done = getStatus(u.id) === 'done';
                return `<button type="button" class="conn-chip ${done ? 'is-done' : ''}" data-jump="${esc(u.id)}">${done ? '✓' : '→'} ${esc(u.title)}</button>`;
              }).join('') : '<span class="drawer-prose" style="font-size:0.8rem">Fronteira / Especialização</span>'}
            </div>
          </div>
        </div>
      </div>

      ${(node.crossLinks || []).length ? `
        <div class="drawer-section">
          <h3>Conexões com Outros Roadmaps</h3>
          <div class="cross-list">
            ${node.crossLinks.map((link) => {
              const reg = getRegistryEntry(link.roadmapId);
              const extStatus = getExternalNodeStatus(link.roadmapId, link.nodeId);
              const isDone = extStatus === 'done';
              const href = reg ? `${reg.file}#node=${encodeURIComponent(link.nodeId)}` : '#';
              return `
                <a class="cross-link-card" href="${esc(href)}">
                  <div>
                    <div class="cross-link-meta">${esc(relationLabel(link.relation))} · ${esc(reg ? reg.title : link.roadmapId)} ${isDone ? '· ✓ Concluído lá' : ''}</div>
                    <div class="cross-link-title">${esc(reg ? reg.icon : '⇄')} ${esc(link.label)}</div>
                    ${link.note ? `<div class="cross-link-note">${esc(link.note)}</div>` : ''}
                  </div>
                  <span aria-hidden="true">↗</span>
                </a>
              `;
            }).join('')}
          </div>
        </div>
      ` : ''}

      <div class="drawer-section">
        <h3>Checklist de Domínio</h3>
        <ul class="checklist-list">
          ${(node.checklist || []).map((item, idx) => {
            const key = `${node.id}::${idx}`;
            const checked = !!state.checklist[key];
            return `
              <li class="checklist-item ${checked ? 'checked' : ''}">
                <input type="checkbox" id="dchk-${idx}" data-cl-key="${esc(key)}" ${checked ? 'checked' : ''} />
                <label for="dchk-${idx}"><span>${esc(item)}</span></label>
              </li>
            `;
          }).join('')}
        </ul>
      </div>

      <div class="drawer-section">
        <h3>Critério de Conclusão</h3>
        <div class="callout callout-success">
          <strong>Você dominou este tópico quando:</strong><br />
          ${esc(node.completionCriterion)}
        </div>
      </div>

      ${(node.pitfalls || []).length ? `
        <div class="drawer-section">
          <h3>Armadilhas Comuns</h3>
          <div class="callout callout-warning">
            <ul>${node.pitfalls.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>
          </div>
        </div>
      ` : ''}

      <div class="drawer-section">
        <h3>Recursos Curados</h3>
        <div class="resource-list">
          ${(node.resources || []).map((r) => `
            <a class="resource-card" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">
              <div>
                <div class="resource-title">${esc(r.title)}</div>
                <div class="resource-tags">
                  ${r.drive ? '<span class="resource-tag resource-tag-drive">☁ Meu Drive</span>' : ''}
                  <span class="resource-tag">${esc(r.type)}</span>
                  <span class="resource-tag">${r.drive ? 'E-book PDF' : (r.free ? 'Gratuito' : 'Pago / Livro')}</span>
                  <span class="resource-tag">${esc(r.level)}</span>
                </div>
              </div>
              <span aria-hidden="true">↗</span>
            </a>
          `).join('')}
        </div>
      </div>

      <div class="drawer-section">
        <h3>Suas Anotações</h3>
        <textarea class="notes-area" id="drawer-notes" placeholder="Anote dúvidas, fórmulas-chave, links pessoais ou exercícios...">${esc(state.notes[node.id] || '')}</textarea>
      </div>
    `;

    body.querySelectorAll('.status-btn').forEach((btn) => {
      btn.addEventListener('click', () => setStatus(node.id, btn.dataset.val));
    });

    body.querySelectorAll('[data-jump]').forEach((btn) => {
      btn.addEventListener('click', () => openDrawer(btn.dataset.jump));
    });

    body.querySelectorAll('[data-cl-key]').forEach((chk) => {
      chk.addEventListener('change', (e) => {
        const key = e.target.dataset.clKey;
        if (e.target.checked) {
          state.checklist[key] = true;
          if (getStatus(node.id) === 'todo') state.status[node.id] = 'in_progress';
        } else {
          delete state.checklist[key];
        }
        saveState();
        renderAll();
        renderDrawer(node.id);
      });
    });

    document.getElementById('drawer-notes').addEventListener('input', (e) => {
      const val = e.target.value;
      if (val.trim()) state.notes[node.id] = val;
      else delete state.notes[node.id];
      saveState();
    });
  }

  drawer.addEventListener('click', (e) => {
    if (e.target === drawer) closeDrawer();
  });
  document.getElementById('drawer-close').addEventListener('click', closeDrawer);

  // Filters
  document.getElementById('search-input').addEventListener('input', (e) => {
    filters.search = e.target.value.trim();
    renderRoadmap();
  });

  document.querySelectorAll('[data-filter-status]').forEach((btn) => {
    btn.addEventListener('click', () => {
      filters.status = btn.dataset.filterStatus;
      document.querySelectorAll('[data-filter-status]').forEach((b) => b.classList.toggle('active', b === btn));
      renderRoadmap();
    });
  });

  document.querySelectorAll('[data-filter-priority]').forEach((btn) => {
    btn.addEventListener('click', () => {
      filters.priority = btn.dataset.filterPriority;
      document.querySelectorAll('[data-filter-priority]').forEach((b) => b.classList.toggle('active', b === btn));
      renderRoadmap();
    });
  });

  // Export / Import / Reset / Theme
  document.getElementById('btn-theme').addEventListener('click', toggleTheme);

  document.getElementById('btn-export').addEventListener('click', () => {
    const blob = new Blob(
      [JSON.stringify({ roadmapId: ROADMAP_ID, exportedAt: new Date().toISOString(), state }, null, 2)],
      { type: 'application/json' }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${ROADMAP_ID}-progresso.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Progresso exportado em JSON!');
  });

  const fileInput = document.getElementById('file-import');
  document.getElementById('btn-import').addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        state = { ...defaultState(), ...(parsed.state || parsed) };
        saveState();
        renderAll();
        showToast('Progresso importado com sucesso!');
      } catch {
        showToast('Arquivo JSON inválido.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  });

  document.getElementById('btn-reset').addEventListener('click', () => {
    if (!confirm('Tem certeza que deseja limpar todo o progresso e anotações deste roadmap?')) return;
    state = defaultState();
    saveState();
    renderAll();
    showToast('Progresso resetado.');
  });

  // Deep link handler (#node=<id>) for cross-roadmap navigation
  function handleDeepLink() {
    const hash = window.location.hash || '';
    if (!hash.startsWith('#node=')) return;
    const targetId = decodeURIComponent(hash.slice(6));
    if (!nodeMap.has(targetId)) return;
    requestAnimationFrame(() => {
      const card = document.querySelector(`.node-card[data-node-id="${CSS.escape(targetId)}"]`);
      if (card) {
        card.scrollIntoView({ behavior: 'smooth', block: 'center' });
        card.classList.add('is-deep-linked');
        setTimeout(() => card.classList.remove('is-deep-linked'), 3200);
      }
      openDrawer(targetId);
    });
  }

  function renderAll() {
    renderSwitcher();
    renderHeaderAndStats();
    renderTierNav();
    renderRoadmap();
  }

  // Sticky hamburger menu behavior
  const controlsBar = document.getElementById('controls-bar');
  const stickyMenuWrap = document.getElementById('sticky-menu-wrap');
  const stickyMenuBtn = document.getElementById('sticky-menu-btn');
  const stickyMenuDropdown = document.getElementById('sticky-menu-dropdown');
  const heroEl = document.querySelector('.hero');

  function setStickyMenuOpen(open) {
    stickyMenuDropdown.classList.toggle('open', open);
    stickyMenuWrap.classList.toggle('is-open', open);
    stickyMenuBtn.setAttribute('aria-expanded', String(open));
  }

  stickyMenuBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = stickyMenuDropdown.classList.contains('open');
    setStickyMenuOpen(!isOpen);
  });

  document.addEventListener('click', (e) => {
    if (!stickyMenuWrap.contains(e.target)) setStickyMenuOpen(false);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && stickyMenuDropdown.classList.contains('open')) {
      setStickyMenuOpen(false);
      stickyMenuBtn.focus();
    }
  });

  if (heroEl && 'IntersectionObserver' in window) {
    const stickyObserver = new IntersectionObserver(
      (entries) => {
        const heroOutOfView = !entries[0].isIntersecting;
        controlsBar.classList.toggle('is-stuck', heroOutOfView);
        if (!heroOutOfView) setStickyMenuOpen(false);
      },
      { threshold: 0 }
    );
    stickyObserver.observe(heroEl);
  }

  // Keep SVG lines crisp on resize
  const ro = new ResizeObserver(() => requestAnimationFrame(drawConnections));
  ro.observe(document.getElementById('roadmap-canvas'));
  window.addEventListener('resize', () => requestAnimationFrame(drawConnections));
  window.addEventListener('hashchange', handleDeepLink);

  initTheme();
  saveState(); // initialize meta summary for switcher/hub
  renderAll();
  handleDeepLink();
})();
