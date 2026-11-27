/*
 * Wiki Standards — comportamento do site (tema, busca, sumário, navegação).
 * Carregado antes do Docsify: define window.$docsify e registra o plugin de pós-renderização.
 */

const originalFetch = window.fetch.bind(window);
const cacheBuster = '20261127';

// Docsify busca os arquivos dinamicamente; forçar no-store e versionamento
// evita que home, sidebar e catálogo fiquem presos em cache antigo.
window.fetch = function (resource, config = {}) {
  let nextResource = resource;

  if (typeof nextResource === 'string' && !/^https?:\/\//i.test(nextResource) && /\.(md|json)$/i.test(nextResource)) {
    const separator = nextResource.includes('?') ? '&' : '?';
    nextResource = `${nextResource}${separator}v=${cacheBuster}`;
  }

  return originalFetch(nextResource, {
    ...config,
    cache: 'no-store',
  });
};

window.$docsify = {
  name: 'Wiki Standards',
  logo: 'assets/wiki-standards-horizontal.svg',
  auto2top: true,
  // folga no topo ao rolar até uma âncora (item do sumário, link compartilhado): o título não cola na borda
  topMargin: 96,
  homepage: 'home.md',
  loadSidebar: true,
  // sem isto o Docsify procura _sidebar.md em cada subpasta e recebe 404 antes de cair na raiz
  alias: { '/.*/_sidebar.md': '/_sidebar.md' },
  maxLevel: 0,
  subMaxLevel: 0,
};

const themeLink = document.getElementById('docsify-theme');
const themeToggle = document.getElementById('appearance-toggle');
const themeMenu = document.getElementById('appearance-menu');
const themeOptions = [...document.querySelectorAll('[data-theme-choice]')];
const revokedToggle = document.getElementById('revoked-toggle');
const revokedToggleCount = document.getElementById('revoked-toggle-count');
const revokedSwitcher = document.getElementById('revoked-switcher');
const wideLayout = window.matchMedia('(min-width: 1280px)');
let revokedCount = 0;
const skipLink = document.getElementById('skip-link');
const readingProgress = document.getElementById('reading-progress');
const backToTop = document.getElementById('back-to-top');
const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const themeUrls = {
  light: '//cdn.jsdelivr.net/npm/docsify@4/lib/themes/vue.css',
  dark: '//cdn.jsdelivr.net/npm/docsify@4/lib/themes/dark.css',
};
const logoUrls = {
  light: 'assets/wiki-standards-horizontal.svg',
  dark: 'assets/wiki-standards-horizontal-dark.svg',
};

function storedTheme() {
  return localStorage.getItem('wiki-standards-theme') || 'auto';
}

function storedRevokedPreference() {
  return localStorage.getItem('wiki-standards-hide-revoked') === 'true';
}

function activeTheme(choice) {
  return choice === 'auto' ? (systemTheme.matches ? 'dark' : 'light') : choice;
}

const themeLabels = { auto: 'Automático', light: 'Claro', dark: 'Escuro' };

function applyTheme(choice) {
  const resolvedTheme = activeTheme(choice);
  // só escreve quando muda: reatribuir o mesmo href faz o navegador recarregar a folha de estilo
  if (themeLink.getAttribute('href') !== themeUrls[resolvedTheme]) {
    themeLink.setAttribute('href', themeUrls[resolvedTheme]);
  }
  document.body.dataset.themeMode = resolvedTheme;
  // a barra de rolagem da própria página também segue o tema
  document.documentElement.style.colorScheme = resolvedTheme;
  document.querySelectorAll('.sidebar h1 img, .home-logo').forEach((logo) => {
    if (logo.getAttribute('src') !== logoUrls[resolvedTheme]) {
      logo.setAttribute('src', logoUrls[resolvedTheme]);
    }
  });
  themeOptions.forEach((option) => {
    option.setAttribute('aria-checked', String(option.dataset.themeChoice === choice));
  });
  const name = `Aparência: ${themeLabels[choice]}`;
  if (themeToggle.getAttribute('aria-label') !== name) {
    themeToggle.setAttribute('aria-label', name);
    themeToggle.setAttribute('title', name);
  }
}

function closeThemeMenu({ restoreFocus = false } = {}) {
  const wasOpen = !themeMenu.hidden;
  themeMenu.hidden = true;
  themeToggle.setAttribute('aria-expanded', 'false');
  if (wasOpen && restoreFocus) {
    themeToggle.focus();
  }
}

function openThemeMenu() {
  themeMenu.hidden = false;
  themeToggle.setAttribute('aria-expanded', 'true');
  const checked = themeOptions.find((option) => option.getAttribute('aria-checked') === 'true');
  (checked || themeOptions[0]).focus();
}

// interruptor: aria-checked = "ocultar trechos revogados" ligado; o rótulo não muda
function applyRevokedPreference(hidden) {
  document.body.dataset.hideRevoked = hidden ? 'true' : 'false';
  if (revokedToggle) {
    revokedToggle.setAttribute('aria-checked', String(hidden));
  }
  if (revokedToggleCount) {
    revokedToggleCount.textContent = revokedCount ? `(${revokedCount})` : '';
  }
}

function enhanceRevokedSections() {
  document.querySelectorAll('.markdown-section del').forEach((node) => {
    if (node.parentElement && node.parentElement.classList.contains('revoked-fragment')) {
      return;
    }

    const wrapper = document.createElement('span');
    wrapper.className = 'revoked-fragment';

    const placeholder = document.createElement('span');
    placeholder.className = 'revoked-placeholder';
    placeholder.textContent = '[trecho revogado oculto]';

    node.parentNode.insertBefore(wrapper, node);
    wrapper.appendChild(placeholder);
    wrapper.appendChild(node);
  });
}

// células curtas ("11 - 14", "15A", "R$ 1.000") não quebram em duas linhas; as longas seguem
// quebrando, então nenhuma tabela fica mais larga por causa disso
const SHORT_CELL_MAX = 12;

function markShortTableCells() {
  document.querySelectorAll('.markdown-section td, .markdown-section th').forEach((cell) => {
    const text = cell.textContent.trim();
    cell.classList.toggle('short-cell', text.length > 0 && text.length <= SHORT_CELL_MAX);
  });
}

// o botão de revogados só faz sentido em páginas que têm trecho revogado:
// no desktop vive no sumário (fixo), nas telas estreitas no topo do artigo
function placeRevokedSwitcher() {
  if (!revokedSwitcher) {
    return;
  }

  revokedCount = document.querySelectorAll('.markdown-section .revoked-fragment').length;
  revokedSwitcher.hidden = revokedCount === 0;
  if (!revokedCount) {
    // o Docsify descarta o conteúdo do artigo a cada rota, levando o botão junto: guarda-o fora dele
    if (!revokedSwitcher.isConnected) {
      document.body.appendChild(revokedSwitcher);
    }
    return;
  }

  applyRevokedPreference(storedRevokedPreference());

  const toc = document.getElementById('page-toc');
  const tocContent = document.getElementById('page-toc-content');
  const main = mainContent();

  if (wideLayout.matches && toc && tocContent && !toc.hidden) {
    if (revokedSwitcher.parentElement !== toc) {
      toc.insertBefore(revokedSwitcher, tocContent);
    }
  } else if (main && revokedSwitcher.parentElement !== main) {
    main.prepend(revokedSwitcher);
  }
}

/* ---------- foco e navegação por teclado ---------- */

function mainContent() {
  return document.querySelector('.markdown-section');
}

function focusMainContent() {
  const main = mainContent();
  if (main) {
    main.focus({ preventScroll: true });
  }
}

// o link de pular conteúdo não pode usar âncora: o hash é a rota do Docsify
function setupMainLandmark() {
  const main = mainContent();
  if (main) {
    main.id = 'main-content';
    main.tabIndex = -1;
  }
}

// o botão do menu lateral é criado pelo Docsify; aqui ganha nome e estado (aberto/fechado)
// no celular o menu está aberto quando body tem "close"; no desktop, quando não tem
const mobileLayout = window.matchMedia('(max-width: 768px)');

function syncSidebarToggle() {
  const toggle = document.querySelector('.sidebar-toggle');
  if (!toggle) {
    return;
  }
  const closed = document.body.classList.contains('close');
  const open = mobileLayout.matches ? closed : !closed;
  toggle.setAttribute('aria-label', 'Menu lateral');
  toggle.setAttribute('title', open ? 'Fechar menu lateral' : 'Abrir menu lateral');
  toggle.setAttribute('aria-expanded', String(open));
}

/* ---------- progresso de leitura e voltar ao topo ---------- */

function updateScrollUi() {
  if (!readingProgress || !backToTop) {
    return;
  }

  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const y = window.scrollY;
  const isLongPage = scrollable > window.innerHeight * 1.5;

  readingProgress.classList.toggle('is-visible', isLongPage && y > 8);
  readingProgress.style.transform = `scaleX(${isLongPage ? Math.min(1, y / scrollable) : 0})`;
  backToTop.hidden = !(isLongPage && y > window.innerHeight * 1.2);
}

/* ---------- sumário da página (TOC) ---------- */

function normalizeStandardCode(value) {
  return value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function compactSearchKey(value) {
  return normalizeStandardCode(value).replace(/\s+/g, '');
}

function decodeMarkdownHref(href) {
  return decodeURIComponent(href
    .replace(/\\\(/g, '(')
    .replace(/\\\)/g, ')')
    .replace(/\.md$/, ''));
}

let scrollFrame = null;

function setTocGroupExpanded(group, expanded) {
  if (!group) {
    return;
  }

  group.classList.toggle('is-expanded', expanded);
  const toggle = group.querySelector('.page-toc-toggle');
  const children = group.querySelector('.page-toc-children');

  if (toggle) {
    toggle.setAttribute('aria-expanded', String(expanded));
  }

  if (children) {
    children.hidden = !expanded;
  }
}

function syncTocGroupExpansion(activeId) {
  document.querySelectorAll('.page-toc-group').forEach((group) => {
    const children = group.querySelector('.page-toc-children');
    if (!children) {
      return;
    }

    const containsActive = !!group.querySelector(`.page-toc-link[data-target-id="${activeId}"]`);
    setTocGroupExpanded(group, containsActive);
  });
}

function updatePageTocActive() {
  const links = [...document.querySelectorAll('.page-toc-link')];
  if (!links.length) {
    return;
  }

  const headings = links
    .map((link) => document.getElementById(link.dataset.targetId))
    .filter(Boolean);

  if (!headings.length) {
    return;
  }

  const threshold = 132;
  let activeId = headings[0].id;

  headings.forEach((heading) => {
    if (heading.getBoundingClientRect().top <= threshold) {
      activeId = heading.id;
    }
  });

  links.forEach((link) => {
    const isActive = link.dataset.targetId === activeId;
    link.classList.toggle('is-active', isActive);
    if (isActive) {
      link.setAttribute('aria-current', 'location');
    } else {
      link.removeAttribute('aria-current');
    }
  });

  syncTocGroupExpansion(activeId);
  keepActiveTocLinkInView(links.find((link) => link.dataset.targetId === activeId));
}

// o sumário tem rolagem própria: mantém o item ativo à vista, sem rolar a página
let lastRevealedTocId = null;

function keepActiveTocLinkInView(link) {
  const box = document.getElementById('page-toc-content');
  if (!link || !box || box.clientHeight === 0 || link.dataset.targetId === lastRevealedTocId) {
    return;
  }
  lastRevealedTocId = link.dataset.targetId;

  const margem = 12;
  const area = box.getBoundingClientRect();
  const item = link.getBoundingClientRect();
  if (item.top < area.top + margem) {
    box.scrollTop -= area.top + margem - item.top;
  } else if (item.bottom > area.bottom - margem) {
    box.scrollTop += item.bottom - (area.bottom - margem);
  }
}

function scheduleScrollUpdate() {
  if (scrollFrame !== null) {
    return;
  }

  scrollFrame = window.requestAnimationFrame(() => {
    scrollFrame = null;
    updatePageTocActive();
    updateScrollUi();
  });
}

function renderPageToc() {
  const host = document.getElementById('page-toc');
  const content = document.getElementById('page-toc-content');
  const article = document.querySelector('.markdown-section');

  if (!host || !content || !article) {
    return;
  }

  const headings = [...article.querySelectorAll('h2[id], h3[id]')]
    .filter((heading) => heading.textContent.trim());

  if (!headings.length) {
    host.hidden = true;
    content.innerHTML = '';
    document.body.classList.remove('has-page-toc');
    return;
  }

  const routePath = window.location.hash.replace(/^#\//, '').split('?')[0].split('#')[0];
  const list = document.createElement('ul');
  list.className = 'page-toc-list';

  const groups = [];
  let currentGroup = null;

  headings.forEach((heading) => {
    const level = Number(heading.tagName.slice(1));

    if (level === 2 || !currentGroup) {
      currentGroup = {
        heading,
        children: [],
      };
      groups.push(currentGroup);
      return;
    }

    if (level === 3) {
      currentGroup.children.push(heading);
    }
  });

  groups.forEach((group) => {
    const item = document.createElement('li');
    item.className = 'page-toc-item page-toc-group';
    item.dataset.level = '2';
    item.dataset.groupId = group.heading.id;

    const row = document.createElement('div');
    row.className = 'page-toc-group-row';

    if (group.children.length) {
      const toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.className = 'page-toc-toggle';
      toggle.setAttribute('aria-label', `Alternar subseções de ${group.heading.textContent.trim()}`);
      toggle.setAttribute('aria-expanded', 'false');
      toggle.addEventListener('click', () => {
        const isExpanded = item.classList.contains('is-expanded');
        setTocGroupExpanded(item, !isExpanded);
      });
      row.appendChild(toggle);
    }

    const labelWrap = document.createElement('div');
    labelWrap.className = 'page-toc-group-label';

    const link = document.createElement('a');
    link.className = 'page-toc-link';
    link.href = `#/${routePath}?id=${group.heading.id}`;
    link.dataset.targetId = group.heading.id;
    link.textContent = group.heading.textContent.trim();
    link.title = link.textContent;
    labelWrap.appendChild(link);
    row.appendChild(labelWrap);
    item.appendChild(row);

    if (group.children.length) {
      const childList = document.createElement('ul');
      childList.className = 'page-toc-children';
      childList.hidden = true;

      group.children.forEach((heading) => {
        const childItem = document.createElement('li');
        childItem.className = 'page-toc-item';
        childItem.dataset.level = '3';

        const childLink = document.createElement('a');
        childLink.className = 'page-toc-link';
        childLink.href = `#/${routePath}?id=${heading.id}`;
        childLink.dataset.targetId = heading.id;
        childLink.textContent = heading.textContent.trim();
        childLink.title = childLink.textContent;

        childItem.appendChild(childLink);
        childList.appendChild(childItem);
      });

      item.appendChild(childList);
    }

    list.appendChild(item);
  });

  content.innerHTML = '';
  content.appendChild(list);
  lastRevealedTocId = null;
  host.hidden = false;
  document.body.classList.add('has-page-toc');
  updatePageTocActive();
}

/* ---------- índice da busca ---------- */

function extractMarkdownLinks(text) {
  const regex = /\[([^\]]+)\]\(((?:\\.|[^)])+)\)/g;
  return [...text.matchAll(regex)].map((match) => ({
    label: match[1].trim(),
    href: decodeMarkdownHref(match[2].trim()),
  }));
}

function stripMarkdown(text) {
  return text
    .replace(/\[([^\]]+)\]\(((?:\\.|[^)])+)\)/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseMarkdownTableRows(text) {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.startsWith('|'))
    .map((line) => line.replace(/^\|/, '').replace(/\|$/, '').split('|').map((cell) => cell.trim()))
    .filter((cells) => cells.length > 1 && !cells.every((cell) => /^:?-{3,}:?$/.test(cell.replace(/\s/g, ''))));
}

function createSearchRecord(record) {
  return {
    kind: record.kind || 'norma',
    code: record.code,
    title: record.title || 'Norma disponível para consulta',
    family: record.family,
    href: record.href,
    aliases: [...record.aliases],
  };
}

function labelSearchKind(kind) {
  const labels = {
    norma: 'Norma',
    relacao: 'Equivalência',
  };
  return labels[kind] || 'Consulta';
}

function resolveSitePath(path) {
  const cleanPath = String(path || '').replace(/^\/+/, '');
  const { pathname } = window.location;
  const marker = '/#/';
  const hashIndex = pathname.indexOf(marker);
  const basePath = hashIndex >= 0
    ? pathname.slice(0, hashIndex + 1)
    : pathname.replace(/[^/]*$/, '');
  return `${basePath}${cleanPath}`;
}

function parseCpcQuickLinks(markdown) {
  return parseMarkdownTableRows(markdown)
    .map((cells) => extractMarkdownLinks(cells[0])[0])
    .filter(Boolean)
    .map((link) => ({
      code: stripMarkdown(link.label),
      href: link.href,
    }));
}

function sortCpcQuickLinks(links) {
  return [...links].sort((left, right) => left.code.localeCompare(right.code, 'pt-BR', { numeric: true }));
}

function buildCatalogSearchIndex(sourceTexts) {
  const recordsByHref = new Map();
  const relationRecords = new Map();

  const upsertRecord = (payload) => {
    if (!payload.href) {
      return null;
    }
    const existing = recordsByHref.get(payload.href) || {
      kind: 'norma',
      code: payload.code,
      title: '',
      family: payload.family || '',
      href: payload.href,
      aliases: new Set(),
    };
    if (payload.code) {
      existing.code = payload.code;
    }
    if (payload.title) {
      existing.title = payload.title;
    }
    if (payload.family) {
      existing.family = payload.family;
    }
    recordsByHref.set(payload.href, existing);
    return existing;
  };

  const addAliases = (record, values) => {
    values
      .map((value) => stripMarkdown(value))
      .filter((value) => value && value !== '-' && value !== '—' && value !== record.code && value !== record.title)
      .forEach((value) => record.aliases.add(value));
  };

  [
    { key: 'cpc-map', family: 'CPC' },
    { key: 'icpc-map', family: 'ICPC' },
    { key: 'nbc-ta-cta-map', family: 'NBC TA/CTA' },
    { key: 'nbc-tg-itg-ctg-map', family: 'NBC TG/ITG/CTG' },
  ].forEach((source) => {
    const key = source.key;
    parseMarkdownTableRows(sourceTexts[key]).forEach((cells) => {
      const links = extractMarkdownLinks(cells[0]);
      if (!links.length) {
        return;
      }
      const primary = links[0];
      const record = upsertRecord({
        code: primary.label,
        href: primary.href,
        family: source.family,
      });
      if (!record) {
        return;
      }
      if (cells[1] && !record.title) {
        record.title = stripMarkdown(cells[1]);
      }
      addAliases(record, cells.slice(2));
      addAliases(record, links.slice(1).map((link) => link.label));
    });
  });

  parseMarkdownTableRows(sourceTexts.equivalencias).forEach((cells) => {
    const rowLinks = cells.flatMap((cell) => extractMarkdownLinks(cell));
    if (!rowLinks.length) {
      return;
    }

    const rowTexts = cells.map((cell) => stripMarkdown(cell)).filter((value) => value && value !== '-' && value !== '—');
    rowLinks.forEach((link) => {
      const record = upsertRecord({
        code: link.label,
        href: link.href,
      });
      if (record) {
        addAliases(record, rowTexts);
        addAliases(record, rowLinks.filter((item) => item.href !== link.href).map((item) => item.label));
      }
    });

    const ifrsLabel = rowTexts.find((value) => value.startsWith('IFRS '));
    if (!ifrsLabel) {
      return;
    }

    const normalizedIfrs = compactSearchKey(ifrsLabel);
    if (!relationRecords.has(normalizedIfrs)) {
      const relatedCodes = rowLinks.map((link) => link.label).join(' / ');
      relationRecords.set(normalizedIfrs, {
        kind: 'relacao',
        code: ifrsLabel,
        title: `Equivalência com ${relatedCodes}`,
        family: 'Equivalências',
        href: '/catalogo/equivalencias-cpc-nbc-ifrs',
        aliases: rowTexts.filter((value) => value !== ifrsLabel),
      });
    }
  });

  return [
    ...[...recordsByHref.values()].map(createSearchRecord),
    ...[...relationRecords.values()].map((record) => ({
      ...record,
      aliases: [...record.aliases],
    })),
  ].map((record) => ({
    ...record,
    codeNormalized: normalizeStandardCode(record.code),
    codeCompact: compactSearchKey(record.code),
    titleNormalized: normalizeStandardCode(record.title),
    familyNormalized: normalizeStandardCode(record.family),
    aliasNormalized: record.aliases.map((alias) => normalizeStandardCode(alias)),
    aliasCompact: record.aliases.map((alias) => compactSearchKey(alias)),
    searchableText: normalizeStandardCode([record.code, record.title, record.family, ...record.aliases].join(' ')),
  }));
}

let catalogSearchPromise;
async function loadCatalogSearchIndex() {
  if (!catalogSearchPromise) {
    const sources = {
      'cpc-map': 'catalogo/cpc-map.md',
      'icpc-map': 'catalogo/icpc-map.md',
      'nbc-ta-cta-map': 'catalogo/nbc-ta-cta-map.md',
      'nbc-tg-itg-ctg-map': 'catalogo/nbc-tg-itg-ctg-map.md',
      equivalencias: 'catalogo/equivalencias-cpc-nbc-ifrs.md',
    };

    catalogSearchPromise = Promise.all(
      Object.entries(sources).map(async ([key, path]) => {
        const response = await fetch(resolveSitePath(path));
        if (!response.ok) {
          throw new Error(`Falha ao carregar ${path}`);
        }
        return [key, await response.text()];
      })
    ).then((entries) => buildCatalogSearchIndex(Object.fromEntries(entries)));
  }
  return catalogSearchPromise;
}

let cpcQuickLinksPromise;
async function loadCpcQuickLinks() {
  if (!cpcQuickLinksPromise) {
    cpcQuickLinksPromise = fetch(resolveSitePath('catalogo/cpc-map.md'))
      .then((response) => {
        if (!response.ok) {
          throw new Error('Falha ao carregar catalogo/cpc-map.md');
        }
        return response.text();
      })
      .then(parseCpcQuickLinks)
      .then(sortCpcQuickLinks);
  }
  return cpcQuickLinksPromise;
}

function currentRoutePath() {
  return `/${window.location.hash.replace(/^#\/?/, '').split('?')[0].replace(/^\/?/, '')}`.replace(/\/+$/, '');
}

// o Docsify marca o link "/" (Início) como ativo em qualquer página fora da sidebar; só vale na home
function fixSidebarActive() {
  const route = currentRoutePath();
  document.querySelectorAll('.sidebar-nav li.active > a').forEach((link) => {
    const href = (link.getAttribute('href') || '').replace(/^#/, '').replace(/\/+$/, '');
    if (href === route) {
      link.setAttribute('aria-current', 'page');
    } else {
      link.parentElement.classList.remove('active');
      link.removeAttribute('aria-current');
    }
  });
}

async function setupCpcQuickJump() {
  const sidebarNav = document.querySelector('.sidebar-nav');
  if (!sidebarNav) {
    return;
  }

  let host = sidebarNav.querySelector('[data-cpc-quick-jump]');
  if (!host) {
    host = document.createElement('section');
    host.className = 'sidebar-quick-group';
    host.dataset.cpcQuickJump = 'true';
    host.dataset.expanded = 'false';
    host.innerHTML = `
      <button class="sidebar-quick-toggle" type="button" aria-expanded="false">Normas CPC</button>
      <ul class="sidebar-quick-list" hidden></ul>
    `;
    sidebarNav.prepend(host);
  }

  const toggle = host.querySelector('.sidebar-quick-toggle');
  const list = host.querySelector('.sidebar-quick-list');
  if (!toggle || !list) {
    return;
  }

  if (host.dataset.bound !== 'true') {
    host.dataset.bound = 'true';
    toggle.addEventListener('click', () => {
      const expanded = host.dataset.expanded === 'true';
      host.dataset.expanded = expanded ? 'false' : 'true';
      toggle.setAttribute('aria-expanded', String(!expanded));
      list.hidden = expanded;
    });
  }

  const links = await loadCpcQuickLinks();
  const routePath = currentRoutePath();
  let activeLink = null;
  list.innerHTML = '';

  links.forEach((entry) => {
    const item = document.createElement('li');
    item.className = 'sidebar-quick-item';

    const link = document.createElement('a');
    link.className = 'sidebar-quick-link';
    link.href = `#${entry.href}`;
    link.textContent = entry.code;
    if (entry.href === routePath) {
      link.classList.add('is-active');
      link.setAttribute('aria-current', 'page');
      host.dataset.expanded = 'true';
      toggle.setAttribute('aria-expanded', 'true');
      list.hidden = false;
      activeLink = link;
    }

    item.appendChild(link);
    list.appendChild(item);
  });

  if (activeLink) {
    const linkTop = activeLink.getBoundingClientRect().top - list.getBoundingClientRect().top + list.scrollTop;
    list.scrollTop = linkTop - list.clientHeight / 2 + activeLink.offsetHeight / 2;
  }

  if (host.dataset.expanded !== 'true') {
    toggle.setAttribute('aria-expanded', 'false');
    list.hidden = true;
  }
}

/* ---------- busca ---------- */

const SEARCH_SUGGESTIONS = ['CPC 06', 'IFRS 16', 'NBC TA 700', 'Receita'];

function rankCatalogSearch(records, query) {
  const normalizedQuery = normalizeStandardCode(query);
  const compactQuery = compactSearchKey(query);
  const queryTerms = normalizedQuery.split(' ').filter(Boolean);

  if (!normalizedQuery || compactQuery.length < 2) {
    return [];
  }

  return records
    .map((record) => {
      let score = 0;
      let alias = '';

      if (record.codeCompact === compactQuery) {
        score = 1000;
      } else if (record.codeNormalized === normalizedQuery) {
        score = 980;
      } else if (record.aliasCompact.includes(compactQuery)) {
        score = 900;
        alias = record.aliases[record.aliasCompact.indexOf(compactQuery)];
      } else if (record.codeCompact.startsWith(compactQuery)) {
        score = 860 - (record.codeCompact.length - compactQuery.length);
      } else if (record.codeNormalized.startsWith(normalizedQuery)) {
        score = 820 - (record.codeNormalized.length - normalizedQuery.length);
      } else if (record.titleNormalized.includes(normalizedQuery)) {
        score = 700 - record.titleNormalized.indexOf(normalizedQuery);
      } else {
        const aliasIndex = record.aliasNormalized.findIndex((value) => value.includes(normalizedQuery));
        if (aliasIndex >= 0) {
          score = 660 - aliasIndex;
          alias = record.aliases[aliasIndex];
        } else if (queryTerms.length > 1 && queryTerms.every((term) => record.searchableText.includes(term))) {
          score = 520;
        } else if (record.familyNormalized.includes(normalizedQuery)) {
          score = 320;
        }
      }

      return score > 0 ? { score, record, alias } : null;
    })
    .filter(Boolean)
    .sort((left, right) => right.score - left.score || left.record.code.localeCompare(right.record.code, 'pt-BR'))
    .slice(0, 8)
    .map((item) => ({ record: item.record, alias: item.alias }));
}

function foldForHighlight(value) {
  return value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

// escreve o texto em `parent` com <mark> nos trechos que casam com a consulta (sem acento/caixa)
function appendHighlighted(parent, text, query) {
  const haystack = foldForHighlight(text);
  const folded = foldForHighlight(query).trim();
  const terms = [...new Set([folded, ...folded.split(/\s+/)])]
    .filter((term) => term.length >= 2)
    .sort((left, right) => right.length - left.length);

  // a dobra de acentos preserva o comprimento em texto pré-composto; se não preservar, não destaca
  if (!terms.length || haystack.length !== text.length) {
    parent.appendChild(document.createTextNode(text));
    return;
  }

  const ranges = [];
  terms.forEach((term) => {
    let from = 0;
    let at = haystack.indexOf(term, from);
    while (at >= 0) {
      ranges.push([at, at + term.length]);
      from = at + term.length;
      at = haystack.indexOf(term, from);
    }
  });

  ranges.sort((left, right) => left[0] - right[0]);
  const merged = [];
  ranges.forEach((range) => {
    const last = merged[merged.length - 1];
    if (last && range[0] <= last[1]) {
      last[1] = Math.max(last[1], range[1]);
    } else {
      merged.push([...range]);
    }
  });

  let cursor = 0;
  merged.forEach(([start, end]) => {
    if (start > cursor) {
      parent.appendChild(document.createTextNode(text.slice(cursor, start)));
    }
    const mark = document.createElement('mark');
    mark.textContent = text.slice(start, end);
    parent.appendChild(mark);
    cursor = end;
  });
  if (cursor < text.length) {
    parent.appendChild(document.createTextNode(text.slice(cursor)));
  }
}

function renderSuggestions(container, message, suggestions) {
  container.removeAttribute('role');
  container.removeAttribute('aria-label');

  const empty = document.createElement('div');
  empty.className = 'catalog-search-empty';

  const text = document.createElement('p');
  text.textContent = message;
  empty.appendChild(text);

  if (suggestions.length) {
    const list = document.createElement('div');
    list.className = 'catalog-search-suggestions';
    suggestions.forEach((suggestion) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'catalog-search-chip';
      chip.dataset.suggestion = suggestion;
      chip.textContent = suggestion;
      list.appendChild(chip);
    });
    empty.appendChild(list);
  }

  container.appendChild(empty);
}

// devolve o texto anunciado aos leitores de tela
function renderCatalogSearchResults(container, results, query) {
  container.hidden = false;
  container.innerHTML = '';
  const trimmed = query.trim();

  if (!trimmed) {
    renderSuggestions(container, 'Digite um código (CPC 06), um título (Arrendamentos) ou uma norma IFRS (IFRS 16).', SEARCH_SUGGESTIONS);
    return '';
  }

  if (compactSearchKey(trimmed).length < 2) {
    renderSuggestions(container, 'Continue digitando: use pelo menos 2 caracteres.', []);
    return '';
  }

  if (!results.length) {
    renderSuggestions(container, `Nenhuma norma encontrada para “${trimmed}”. Tente um destes:`, SEARCH_SUGGESTIONS);
    return 'Nenhuma norma encontrada.';
  }

  container.setAttribute('role', 'listbox');
  container.setAttribute('aria-label', 'Resultados da busca');

  results.forEach(({ record, alias }, index) => {
    const item = document.createElement('div');
    item.id = `catalog-search-option-${index}`;
    item.setAttribute('role', 'option');
    item.setAttribute('aria-selected', 'false');
    item.className = 'catalog-search-item';
    item.dataset.href = record.href;
    item.dataset.index = String(index);

    const line = document.createElement('span');
    line.className = 'catalog-search-line';

    const code = document.createElement('span');
    code.className = 'catalog-search-code';
    appendHighlighted(code, record.code, trimmed);

    const badge = document.createElement('span');
    badge.className = 'catalog-search-badge';
    badge.textContent = labelSearchKind(record.kind);

    line.appendChild(code);
    line.appendChild(badge);

    const title = document.createElement('span');
    title.className = 'catalog-search-title';
    appendHighlighted(title, record.title, trimmed);

    const meta = document.createElement('span');
    meta.className = 'catalog-search-meta';
    meta.textContent = [record.family, alias ? `Também: ${alias}` : ''].filter(Boolean).join(' · ');

    item.appendChild(line);
    item.appendChild(title);
    item.appendChild(meta);
    container.appendChild(item);
  });

  return results.length === 1 ? '1 resultado.' : `${results.length} resultados.`;
}

function navigateFromCatalogSearch(href) {
  if (!href) {
    return;
  }
  window.location.hash = `#${href}`;
}

async function setupCatalogSearch() {
  const container = document.getElementById('catalog-search-host');
  const modal = document.getElementById('catalog-search-modal');
  const launcher = document.getElementById('catalog-search-launcher');
  const closeButton = document.getElementById('catalog-search-close');
  const input = document.getElementById('catalog-search-input');
  const resultsPanel = document.getElementById('catalog-search-results');
  const status = document.getElementById('catalog-search-status');
  if (!container || !modal || !launcher || !closeButton || !input || !resultsPanel || !status) {
    return;
  }
  if (container.dataset.bound === 'true') {
    return;
  }
  container.dataset.bound = 'true';
  let records = [];
  let activeIndex = -1;
  let currentResults = [];
  let isReady = false;
  let loadFailed = false;
  let previousBodyOverflow = '';

  const focusSearchInput = () => {
    input.focus();
    input.select();
  };

  const setActiveResult = (index, { scroll = false } = {}) => {
    activeIndex = index;
    resultsPanel.querySelectorAll('.catalog-search-item').forEach((item) => {
      const isActive = Number(item.dataset.index) === index;
      item.classList.toggle('is-active', isActive);
      item.setAttribute('aria-selected', String(isActive));
      if (isActive && scroll) {
        item.scrollIntoView({ block: 'nearest' });
      }
    });

    const activeItem = resultsPanel.querySelector(`#catalog-search-option-${index}`);
    if (activeItem) {
      input.setAttribute('aria-activedescendant', activeItem.id);
    } else {
      input.removeAttribute('aria-activedescendant');
    }
  };

  const render = () => {
    currentResults = isReady ? rankCatalogSearch(records, input.value) : [];
    const announcement = renderCatalogSearchResults(resultsPanel, currentResults, input.value);
    input.setAttribute('aria-expanded', String(currentResults.length > 0));
    setActiveResult(currentResults.length ? 0 : -1);
    status.textContent = announcement;
  };

  const showUnavailableMessage = () => {
    const message = loadFailed ? 'Não foi possível carregar o catálogo da busca.' : 'Carregando o catálogo…';
    currentResults = [];
    resultsPanel.hidden = false;
    resultsPanel.innerHTML = '';
    renderSuggestions(resultsPanel, message, []);
    input.setAttribute('aria-expanded', 'false');
    setActiveResult(-1);
    status.textContent = message;
  };

  const refreshResults = () => {
    if (!isReady) {
      showUnavailableMessage();
      return;
    }
    render();
  };

  const openCatalogSearch = () => {
    if (!container.hidden) {
      focusSearchInput();
      return;
    }

    previousBodyOverflow = document.body.style.overflow;
    container.hidden = false;
    launcher.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    document.body.dataset.catalogSearchOpen = 'true';

    window.requestAnimationFrame(() => {
      focusSearchInput();
      refreshResults();
    });
  };

  const closeCatalogSearch = ({ restoreFocus = true } = {}) => {
    if (container.hidden) {
      return;
    }

    container.hidden = true;
    launcher.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = previousBodyOverflow;
    delete document.body.dataset.catalogSearchOpen;
    resultsPanel.hidden = true;
    status.textContent = '';
    if (restoreFocus) {
      launcher.focus();
    }
  };

  const chooseResult = (href) => {
    closeCatalogSearch({ restoreFocus: false });
    navigateFromCatalogSearch(href);
    focusMainContent();
  };

  // mantém o Tab dentro do diálogo
  const trapFocus = (event) => {
    const focusable = [...modal.querySelectorAll('button, input')].filter((element) => !element.disabled && element.offsetParent !== null);
    if (!focusable.length) {
      return;
    }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  input.addEventListener('input', refreshResults);

  input.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      closeCatalogSearch();
      return;
    }

    if (!currentResults.length) {
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveResult(Math.min(activeIndex + 1, currentResults.length - 1), { scroll: true });
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveResult(Math.max(activeIndex - 1, 0), { scroll: true });
      return;
    }

    if (event.key === 'Enter') {
      event.preventDefault();
      const result = currentResults[activeIndex] || currentResults[0];
      if (result) {
        chooseResult(result.record.href);
      }
    }
  });

  resultsPanel.addEventListener('click', (event) => {
    const chip = event.target.closest('.catalog-search-chip');
    if (chip) {
      input.value = chip.dataset.suggestion;
      refreshResults();
      focusSearchInput();
      return;
    }

    const item = event.target.closest('.catalog-search-item');
    if (item) {
      chooseResult(item.dataset.href);
    }
  });

  launcher.addEventListener('click', openCatalogSearch);
  closeButton.addEventListener('click', () => closeCatalogSearch());

  container.addEventListener('click', (event) => {
    if (event.target.closest('[data-catalog-search-close]')) {
      closeCatalogSearch();
    }
  });

  modal.addEventListener('keydown', (event) => {
    if (event.key === 'Tab') {
      trapFocus(event);
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.defaultPrevented || event.altKey) {
      return;
    }

    if ((event.key === 'k' || event.key === 'K') && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      if (container.hidden) {
        openCatalogSearch();
      } else {
        closeCatalogSearch();
      }
      return;
    }

    const activeElement = document.activeElement;
    if (
      activeElement &&
      (activeElement === input ||
        activeElement.tagName === 'INPUT' ||
        activeElement.tagName === 'TEXTAREA' ||
        activeElement.isContentEditable)
    ) {
      return;
    }

    if (event.key === '/') {
      event.preventDefault();
      openCatalogSearch();
      return;
    }

    if (event.key === 'Escape') {
      closeCatalogSearch();
    }
  });

  try {
    records = await loadCatalogSearchIndex();
    isReady = true;
    if (!container.hidden) {
      refreshResults();
    }
  } catch (error) {
    loadFailed = true;
    console.warn('Não foi possível carregar o índice da busca.', error);
    if (!container.hidden) {
      refreshResults();
    }
  }
}

/* ---------- inicialização ---------- */

applyTheme(storedTheme());
applyRevokedPreference(storedRevokedPreference());

const logoObserver = new MutationObserver(() => {
  applyTheme(storedTheme());
});
logoObserver.observe(document.body, { childList: true, subtree: true });

themeToggle.addEventListener('click', () => {
  if (themeMenu.hidden) {
    openThemeMenu();
  } else {
    closeThemeMenu();
  }
});

themeOptions.forEach((option) => {
  option.addEventListener('click', () => {
    localStorage.setItem('wiki-standards-theme', option.dataset.themeChoice);
    applyTheme(option.dataset.themeChoice);
    closeThemeMenu({ restoreFocus: true });
  });
});

themeMenu.addEventListener('keydown', (event) => {
  const index = themeOptions.indexOf(document.activeElement);
  const last = themeOptions.length - 1;
  const moves = {
    ArrowDown: index >= last ? 0 : index + 1,
    ArrowUp: index <= 0 ? last : index - 1,
    Home: 0,
    End: last,
  };

  if (event.key in moves) {
    event.preventDefault();
    themeOptions[moves[event.key]].focus();
  } else if (event.key === 'Escape') {
    event.preventDefault();
    closeThemeMenu({ restoreFocus: true });
  } else if (event.key === 'Tab') {
    closeThemeMenu();
  }
});

if (revokedToggle) {
  revokedToggle.addEventListener('click', () => {
    const nextHidden = document.body.dataset.hideRevoked !== 'true';
    localStorage.setItem('wiki-standards-hide-revoked', String(nextHidden));
    applyRevokedPreference(nextHidden);
  });
}

document.addEventListener('click', (event) => {
  if (!event.target.closest('.appearance-switcher')) {
    closeThemeMenu();
  }
});

systemTheme.addEventListener('change', () => {
  if (storedTheme() === 'auto') {
    applyTheme('auto');
  }
});

if (skipLink) {
  skipLink.addEventListener('click', (event) => {
    event.preventDefault();
    focusMainContent();
    const main = mainContent();
    if (main) {
      main.scrollIntoView({ behavior: 'auto', block: 'start' });
    }
  });
}

if (backToTop) {
  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
    focusMainContent();
  });
}

wideLayout.addEventListener('change', placeRevokedSwitcher);
mobileLayout.addEventListener('change', syncSidebarToggle);
new MutationObserver(syncSidebarToggle).observe(document.body, { attributes: true, attributeFilter: ['class'] });

window.addEventListener('scroll', scheduleScrollUpdate, { passive: true });
window.addEventListener('resize', scheduleScrollUpdate);

window.$docsify.plugins = (window.$docsify.plugins || []).concat((hook) => {
  hook.doneEach(() => {
    window.requestAnimationFrame(() => {
      setupMainLandmark();
      syncSidebarToggle();
      fixSidebarActive();
      setupCpcQuickJump().catch((error) => {
        console.warn('Não foi possível montar o atalho de normas CPC.', error);
      });
      enhanceRevokedSections();
      markShortTableCells();
      renderPageToc();
      placeRevokedSwitcher();
      updateScrollUi();
    });
  });
});

setupCatalogSearch().catch((error) => {
  console.warn('Não foi possível ativar a busca do catálogo.', error);
});
