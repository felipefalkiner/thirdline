const DEFAULTS = {
  enabled: true,
  mode: 'thirds',
  color: '#ffffff',
  opacity: 0.6,
  thickness: 1,
  outline: true,
  center: false,
  lang: 'auto',
};

async function updateBadge(enabled) {
  await chrome.action.setBadgeText({ text: enabled ? '' : 'OFF' });
  await chrome.action.setBadgeBackgroundColor({ color: '#555' });
}

chrome.runtime.onInstalled.addListener(async () => {
  const current = await chrome.storage.local.get(null);
  const merged = { ...DEFAULTS, ...current };
  await chrome.storage.local.set(merged);
  await updateBadge(merged.enabled);
});

chrome.runtime.onStartup.addListener(async () => {
  const { enabled = DEFAULTS.enabled } = await chrome.storage.local.get('enabled');
  await updateBadge(enabled);
});

chrome.commands.onCommand.addListener(async (command) => {
  if (command !== 'toggle-overlay') return;
  const { enabled = DEFAULTS.enabled } = await chrome.storage.local.get('enabled');
  await chrome.storage.local.set({ enabled: !enabled });
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && changes.enabled) updateBadge(changes.enabled.newValue);
});
