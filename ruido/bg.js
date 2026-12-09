// Al tocar el ícono se abre la herramienta en una pestaña nueva (no requiere permisos).
chrome.action.onClicked.addListener(async () => {
  try {
    await chrome.tabs.create({ url: chrome.runtime.getURL('app.html') });
  } catch (e) {
    console.error('No se pudo abrir la pestaña', e);
  }
});
