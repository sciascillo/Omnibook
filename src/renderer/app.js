'use strict';

/* Omnibook — prototipo 0.1.0
   Ogni account vive in un profilo Electron isolato e persistente
   (partition "persist:omnibook-<id>"): cookie e sessioni non si mescolano.
   I login avvengono nelle pagine ufficiali Meta (facebook.com e facebook.com/messages). */

const SERVICES = {
  facebook: {
    label: 'Facebook',
    icon: '▤', // icona generica feed, nessun logo reale
    url: 'https://www.facebook.com/',
    defaultColor: '#2f80ed'
  },
  messenger: {
    label: 'Messenger',
    icon: '✉', // icona generica messaggi, nessun logo reale
    // messenger.com è chiuso da aprile 2026: la vista chat ufficiale è questa.
    url: 'https://www.facebook.com/messages/',
    defaultColor: '#9333ea'
  }
};

const COLORS = ['#2f80ed', '#9333ea', '#ec4899', '#f59e0b', '#e5484d', '#14b8a6', '#06b6d4', '#64748b'];
const USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 ' +
  '(KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';
const STORAGE_KEY = 'omnibook-state-v1';

let state = loadState();
let focusedPanel = 0;
let modalService = 'facebook';
let modalColor = COLORS[0];
let editingAccountId = null;

function defaultState() {
  return {
    accounts: [], // { id, service, name, color }
    layout: 2,
    panels: [null, null, null, null], // accountId per pannello
    suspended: {}, // accountId -> true
    unread: {}, // accountId -> numero (dal titolo della pagina, quando esposto)
    collapsed: false,
    closeToTray: true
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    return Object.assign(defaultState(), JSON.parse(raw));
  } catch (_err) {
    return defaultState();
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function accountById(id) {
  return state.accounts.find((a) => a.id === id) || null;
}

function partitionFor(account) {
  return 'persist:omnibook-' + account.id;
}

function totalUnread() {
  return state.accounts.reduce((sum, a) => sum + (state.unread[a.id] || 0), 0);
}

/* ---------------- Rendering sidebar ---------------- */

function renderSidebar() {
  const query = document.getElementById('searchInput').value.trim().toLowerCase();
  for (const service of Object.keys(SERVICES)) {
    const list = document.getElementById(service + 'Accounts');
    list.innerHTML = '';
    const accounts = state.accounts.filter(
      (a) => a.service === service && a.name.toLowerCase().includes(query)
    );
    for (const account of accounts) {
      list.appendChild(accountRow(account));
    }
  }

  const total = totalUnread();
  const totalEl = document.getElementById('totalUnread');
  totalEl.hidden = total === 0;
  totalEl.textContent = '● ' + total + ' non letti';
  if (window.omnibook) window.omnibook.setUnread(total);

  const status = document.getElementById('sidebarStatus');
  status.textContent = state.accounts.length === 0
    ? 'Nessun account'
    : state.accounts.length + (state.accounts.length === 1 ? ' account' : ' account');

  document.getElementById('sidebar').classList.toggle('collapsed', state.collapsed);
  document.getElementById('collapseButton').textContent = state.collapsed ? '›' : '‹';
}

function accountRow(account) {
  const li = document.createElement('li');
  li.className = 'account' + (state.panels.includes(account.id) ? ' open' : '');
  li.title = SERVICES[account.service].label + ' · ' + account.name;

  const avatar = document.createElement('div');
  avatar.className = 'avatar';
  avatar.style.background = account.color;
  avatar.textContent = account.name.trim().charAt(0).toUpperCase() || '?';
  const dot = document.createElement('span');
  dot.className = 'service-dot';
  dot.textContent = SERVICES[account.service].icon;
  avatar.appendChild(dot);

  const meta = document.createElement('div');
  meta.className = 'account-meta';
  const name = document.createElement('div');
  name.className = 'account-name';
  name.textContent = account.name;
  const sub = document.createElement('div');
  sub.className = 'account-sub';
  const unread = state.unread[account.id] || 0;
  sub.textContent = state.suspended[account.id]
    ? 'Sospeso'
    : unread > 0
      ? unread + ' non letti'
      : 'Collegato';
  meta.append(name, sub);

  li.append(avatar, meta);

  if (unread > 0) {
    const badge = document.createElement('span');
    badge.className = 'badge';
    badge.textContent = unread > 99 ? '99+' : String(unread);
    li.appendChild(badge);
  }

  const actions = document.createElement('div');
  actions.className = 'account-actions';
  const rename = document.createElement('button');
  rename.textContent = '✎';
  rename.title = 'Rinomina account';
  rename.addEventListener('click', (event) => {
    event.stopPropagation();
    openAccountModal(account.service, account);
  });
  const remove = document.createElement('button');
  remove.textContent = '🗑';
  remove.title = 'Rimuovi account e cancella la sua sessione';
  remove.addEventListener('click', (event) => {
    event.stopPropagation();
    removeAccount(account);
  });
  actions.append(rename, remove);
  li.appendChild(actions);

  li.addEventListener('click', () => openAccount(account.id));
  return li;
}

/* ---------------- Rendering pannelli ---------------- */

function renderPanels() {
  const container = document.getElementById('panels');
  container.className = 'panels layout-' + state.layout;
  container.innerHTML = '';

  document.querySelectorAll('.layout-switch button').forEach((button) => {
    button.classList.toggle('active', Number(button.dataset.layout) === state.layout);
  });

  for (let index = 0; index < state.layout; index += 1) {
    container.appendChild(panelElement(index));
  }
}

function panelElement(index) {
  const account = accountById(state.panels[index]);
  const panel = document.createElement('section');
  panel.className = 'panel' + (account ? ' ' + account.service : '') +
    (index === focusedPanel ? ' focused' : '');
  panel.addEventListener('mousedown', () => {
    if (focusedPanel !== index) {
      focusedPanel = index;
      document.querySelectorAll('.panel').forEach((p, i) =>
        p.classList.toggle('focused', i === focusedPanel));
    }
  });

  const head = document.createElement('div');
  head.className = 'panel-head';
  const body = document.createElement('div');
  body.className = 'panel-body';

  if (!account) {
    head.innerHTML = '<span class="panel-title">Pannello vuoto</span>';
    const empty = document.createElement('div');
    empty.className = 'panel-empty';
    empty.innerHTML =
      '<strong>Nessun account in questo pannello</strong>' +
      '<span>Scegli un account dalla sidebar, oppure aggiungine uno nuovo.</span>';
    const row = document.createElement('div');
    row.className = 'row';
    for (const service of Object.keys(SERVICES)) {
      const button = document.createElement('button');
      button.className = 'btn-' + service;
      button.textContent = '+ ' + SERVICES[service].label;
      button.addEventListener('click', () => openAccountModal(service));
      row.appendChild(button);
    }
    empty.appendChild(row);
    body.appendChild(empty);
    panel.append(head, body);
    return panel;
  }

  const service = SERVICES[account.service];
  const tag = document.createElement('span');
  tag.className = 'service-tag';
  tag.textContent = service.icon;
  const title = document.createElement('span');
  title.className = 'panel-title';
  title.textContent = service.label + ' · ' + account.name;
  head.append(tag, title);

  const unread = state.unread[account.id] || 0;
  if (unread > 0) {
    const badge = document.createElement('span');
    badge.className = 'badge';
    badge.textContent = unread > 99 ? '99+' : String(unread);
    head.appendChild(badge);
  }

  const tools = document.createElement('div');
  tools.className = 'panel-tools';
  const reload = document.createElement('button');
  reload.textContent = '↻';
  reload.title = 'Ricarica';
  reload.addEventListener('click', () => {
    const view = body.querySelector('webview');
    if (view) view.reload();
  });
  const suspend = document.createElement('button');
  suspend.textContent = state.suspended[account.id] ? '▶' : '❚❚';
  suspend.title = state.suspended[account.id] ? 'Riattiva account' : 'Sospendi account (libera risorse)';
  suspend.addEventListener('click', () => {
    state.suspended[account.id] = !state.suspended[account.id];
    saveState();
    renderAll();
  });
  const close = document.createElement('button');
  close.textContent = '×';
  close.title = 'Chiudi pannello (la sessione resta collegata)';
  close.addEventListener('click', () => {
    state.panels[index] = null;
    saveState();
    renderAll();
  });
  tools.append(reload, suspend, close);
  head.appendChild(tools);

  if (state.suspended[account.id]) {
    const suspended = document.createElement('div');
    suspended.className = 'panel-suspended';
    suspended.innerHTML =
      '<strong>' + escapeHtml(account.name) + ' è sospeso</strong>' +
      '<span>La sessione resta collegata. Riattivalo per vedere i contenuti.</span>';
    const resume = document.createElement('button');
    resume.textContent = 'Riattiva';
    resume.addEventListener('click', () => {
      state.suspended[account.id] = false;
      saveState();
      renderAll();
    });
    suspended.appendChild(resume);
    body.appendChild(suspended);
  } else {
    body.appendChild(webviewFor(account));
  }

  panel.append(head, body);
  return panel;
}

function webviewFor(account) {
  const view = document.createElement('webview');
  view.setAttribute('src', SERVICES[account.service].url);
  view.setAttribute('partition', partitionFor(account));
  view.setAttribute('useragent', USER_AGENT);
  view.setAttribute('allowpopups', 'false');

  // Badge non letti dal titolo della pagina, quando il servizio lo espone
  // (es. "(3) Facebook"). Se il titolo non porta il conteggio, il badge resta
  // all'ultimo valore noto: nessun numero inventato.
  view.addEventListener('page-title-updated', (event) => {
    const match = /\((\d+)\)/.exec(event.title || '');
    const unread = match ? Number(match[1]) : 0;
    if (state.unread[account.id] !== unread) {
      state.unread[account.id] = unread;
      saveState();
      renderSidebar();
      refreshPanelBadges();
    }
  });

  return view;
}

function refreshPanelBadges() {
  // Aggiorna solo le testate senza ricaricare le webview.
  document.querySelectorAll('.panel').forEach((panel, index) => {
    const account = accountById(state.panels[index]);
    if (!account) return;
    const head = panel.querySelector('.panel-head');
    const old = head.querySelector('.badge');
    if (old) old.remove();
    const unread = state.unread[account.id] || 0;
    if (unread > 0) {
      const badge = document.createElement('span');
      badge.className = 'badge';
      badge.textContent = unread > 99 ? '99+' : String(unread);
      head.insertBefore(badge, head.querySelector('.panel-tools'));
    }
  });
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

/* ---------------- Azioni account ---------------- */

function openAccount(accountId) {
  const existing = state.panels.indexOf(accountId);
  if (existing !== -1 && existing < state.layout) {
    focusedPanel = existing;
  } else {
    const emptySlot = state.panels.slice(0, state.layout).indexOf(null);
    const target = emptySlot !== -1 ? emptySlot : focusedPanel;
    state.panels[target] = accountId;
    focusedPanel = target;
  }
  if (state.suspended[accountId]) state.suspended[accountId] = false;
  saveState();
  renderAll();
}

async function removeAccount(account) {
  const ok = window.confirm(
    'Rimuovere "' + account.name + '" (' + SERVICES[account.service].label + ')?\n' +
    'La sua sessione salvata su questo PC verrà cancellata.'
  );
  if (!ok) return;
  state.accounts = state.accounts.filter((a) => a.id !== account.id);
  state.panels = state.panels.map((id) => (id === account.id ? null : id));
  delete state.suspended[account.id];
  delete state.unread[account.id];
  saveState();
  renderAll();
  if (window.omnibook) {
    await window.omnibook.clearPartition(partitionFor(account));
  }
}

/* ---------------- Modale aggiungi / rinomina ---------------- */

function openAccountModal(service, account) {
  editingAccountId = account ? account.id : null;
  modalService = account ? account.service : service;
  modalColor = account ? account.color : SERVICES[modalService].defaultColor;
  document.getElementById('modalTitle').textContent = account
    ? 'Rinomina account'
    : 'Aggiungi account';
  document.getElementById('accountName').value = account ? account.name : '';
  document.getElementById('modalConfirm').textContent = account
    ? 'Salva'
    : 'Continua con il login ufficiale';
  syncModal();
  document.getElementById('modalBackdrop').hidden = false;
  document.getElementById('accountName').focus();
}

function closeAccountModal() {
  document.getElementById('modalBackdrop').hidden = true;
  editingAccountId = null;
}

function syncModal() {
  document.querySelectorAll('.service-card').forEach((card) => {
    card.classList.toggle('selected', card.dataset.service === modalService);
    card.disabled = Boolean(editingAccountId);
    card.style.opacity = editingAccountId && card.dataset.service !== modalService ? '.45' : '1';
  });
  const confirm = document.getElementById('modalConfirm');
  confirm.classList.toggle('messenger', modalService === 'messenger');

  const row = document.getElementById('colorRow');
  row.innerHTML = '';
  for (const color of COLORS) {
    const swatch = document.createElement('button');
    swatch.className = 'color-swatch' + (color === modalColor ? ' selected' : '');
    swatch.style.background = color;
    swatch.title = color;
    swatch.addEventListener('click', () => {
      modalColor = color;
      syncModal();
    });
    row.appendChild(swatch);
  }
}

function confirmAccountModal() {
  const nameInput = document.getElementById('accountName');
  const fallback = editingAccountId
    ? accountById(editingAccountId).name
    : defaultAccountName(modalService);
  const name = nameInput.value.trim() || fallback;

  if (editingAccountId) {
    const account = accountById(editingAccountId);
    account.name = name;
    account.color = modalColor;
    saveState();
    closeAccountModal();
    renderAll();
    return;
  }

  const account = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
    service: modalService,
    name,
    color: modalColor
  };
  state.accounts.push(account);
  saveState();
  closeAccountModal();
  openAccount(account.id);
}

function defaultAccountName(service) {
  const count = state.accounts.filter((a) => a.service === service).length;
  return count === 0 ? 'Personale' : 'Account ' + (count + 1);
}

/* ---------------- Avvio e comandi ---------------- */

function renderAll() {
  renderSidebar();
  renderPanels();
}

document.querySelectorAll('[data-add]').forEach((button) => {
  button.addEventListener('click', () => openAccountModal(button.dataset.add));
});
document.querySelectorAll('.service-card').forEach((card) => {
  card.addEventListener('click', () => {
    if (editingAccountId) return;
    modalService = card.dataset.service;
    if (COLORS.includes(modalColor) &&
        (modalColor === SERVICES.facebook.defaultColor ||
         modalColor === SERVICES.messenger.defaultColor)) {
      modalColor = SERVICES[modalService].defaultColor;
    }
    syncModal();
  });
});
document.getElementById('modalConfirm').addEventListener('click', confirmAccountModal);
document.getElementById('modalClose').addEventListener('click', closeAccountModal);
document.getElementById('modalBackdrop').addEventListener('click', (event) => {
  if (event.target.id === 'modalBackdrop') closeAccountModal();
});
document.getElementById('accountName').addEventListener('keydown', (event) => {
  if (event.key === 'Enter') confirmAccountModal();
});

document.querySelectorAll('.layout-switch button').forEach((button) => {
  button.addEventListener('click', () => {
    state.layout = Number(button.dataset.layout);
    if (focusedPanel >= state.layout) focusedPanel = state.layout - 1;
    saveState();
    renderPanels();
  });
});

document.getElementById('searchInput').addEventListener('input', renderSidebar);
document.getElementById('collapseButton').addEventListener('click', () => {
  state.collapsed = !state.collapsed;
  saveState();
  renderSidebar();
});
document.getElementById('trayButton').addEventListener('click', () => {
  if (window.omnibook) window.omnibook.minimizeToTray();
});

const settingsBackdrop = document.getElementById('settingsBackdrop');
document.getElementById('settingsButton').addEventListener('click', () => {
  document.getElementById('closeToTrayToggle').checked = state.closeToTray;
  settingsBackdrop.hidden = false;
});
document.getElementById('settingsClose').addEventListener('click', () => {
  settingsBackdrop.hidden = true;
});
settingsBackdrop.addEventListener('click', (event) => {
  if (event.target === settingsBackdrop) settingsBackdrop.hidden = true;
});
document.getElementById('closeToTrayToggle').addEventListener('change', (event) => {
  state.closeToTray = event.target.checked;
  saveState();
  if (window.omnibook) window.omnibook.setCloseToTray(state.closeToTray);
});

document.addEventListener('keydown', (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    document.getElementById('searchInput').focus();
  }
  if (event.key === 'Escape') {
    closeAccountModal();
    settingsBackdrop.hidden = true;
  }
});

document.getElementById('sidebarSettings').addEventListener('click', () => {
  document.getElementById('settingsButton').click();
});
document.getElementById('disconnectButton').addEventListener('click', () => {
  // Placeholder onesto: nel prototipo non esiste una disconnessione globale.
  window.alert(
    'Disconnessione globale non ancora attiva nel prototipo.\n' +
    'Per scollegare un account, rimuovilo dalla sidebar (icona cestino): ' +
    'la sua sessione salvata su questo PC verrà cancellata.'
  );
});

if (window.omnibook) window.omnibook.setCloseToTray(state.closeToTray);
renderAll();
