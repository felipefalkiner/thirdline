const DEFAULTS = {
  enabled: true,
  mode: 'thirds',
  color: '#ffffff',
  opacity: 0.6,
  thickness: 1,
  outline: true,
  center: false,
  lang: 'auto', // 'auto' | 'pt_BR' | 'en'
};

const $ = (id) => document.getElementById(id);
const fields = ['enabled', 'mode', 'color', 'opacity', 'thickness', 'outline', 'center', 'lang'];

let shortcut = '';
const messageCache = {};

// No modo automático, só o Chrome em pt-BR fica em português; o resto vai para inglês.
function resolveLocale(pref) {
  if (pref === 'pt_BR' || pref === 'en') return pref;
  const ui = chrome.i18n.getUILanguage().toLowerCase().replace('_', '-');
  return ui === 'pt-br' ? 'pt_BR' : 'en';
}

async function loadMessages(locale) {
  if (!messageCache[locale]) {
    const res = await fetch(chrome.runtime.getURL(`_locales/${locale}/messages.json`));
    const json = await res.json();
    messageCache[locale] = Object.fromEntries(
      Object.entries(json).map(([key, { message }]) => [key, message]),
    );
  }
  return messageCache[locale];
}

async function localize(pref) {
  const locale = resolveLocale(pref);
  const msgs = await loadMessages(locale);
  document.documentElement.lang = locale.replace('_', '-');
  for (const el of document.querySelectorAll('[data-i18n]')) {
    el.textContent = msgs[el.dataset.i18n] ?? el.dataset.i18n;
  }
  $('shortcut').textContent = shortcut || msgs.noShortcut;
}

function render(s) {
  for (const key of fields) {
    const el = $(key);
    if (el.type === 'checkbox') el.checked = !!s[key];
    else el.value = s[key];
  }
  $('opacityOut').textContent = `${Math.round(s.opacity * 100)}%`;
  $('thicknessOut').textContent = `${s.thickness}px`;
  $('options').disabled = !s.enabled;
}

function read(el) {
  if (el.type === 'checkbox') return el.checked;
  if (el.type === 'range') return Number(el.value);
  return el.value;
}

async function init() {
  const stored = await chrome.storage.local.get(null);
  let state = { ...DEFAULTS, ...stored };

  const commands = await chrome.commands.getAll();
  const toggle = commands.find((c) => c.name === 'toggle-overlay');
  shortcut = (toggle && toggle.shortcut) || '';

  await localize(state.lang);
  render(state);

  for (const key of fields) {
    $(key).addEventListener('input', (e) => {
      state = { ...state, [key]: read(e.target) };
      render(state);
      if (key === 'lang') localize(state.lang);
      chrome.storage.local.set({ [key]: state[key] });
    });
  }

  // Mantém o popup em dia se o atalho ligar/desligar a grade com ele aberto.
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local') return;
    for (const [k, { newValue }] of Object.entries(changes)) state[k] = newValue;
    render(state);
  });

  $('editShortcut').addEventListener('click', () => {
    chrome.tabs.create({ url: 'chrome://extensions/shortcuts' });
  });
}

init();
