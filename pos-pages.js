(() => {
  'use strict';
  const frame = document.querySelector('iframe[data-screen]');
  const requestedScreen = frame?.dataset.screen;
  if (!frame || !requestedScreen) return;

  const targetId = `${requestedScreen}-view`;
  let requested = false;
  let styled = false;

  function activatePage() {
    try {
      const doc = frame.contentDocument;
      if (!doc) return;
      const app = doc.getElementById('app');
      if (!app?.classList.contains('active')) return;

      if (!requested) {
        requested = true;
        doc.querySelector(`.tab[data-screen="${requestedScreen}"]`)?.click();
      }

      const view = doc.getElementById(targetId);
      if (!view?.classList.contains('active') || styled) return;

      const style = doc.createElement('style');
      style.dataset.pageShell = 'true';
      style.textContent = `
        .tabs { display: none !important; }
        .view { display: none !important; }
        #${targetId} { display: block !important; }
      `;
      doc.head.append(style);
      styled = true;
    } catch (error) {
      // Cross-origin frame restrictions are intentionally surfaced in the console.
      console.error('Unable to open the requested POS page.', error);
    }
  }

  frame.addEventListener('load', () => {
    requested = false;
    styled = false;
    const timer = window.setInterval(() => {
      activatePage();
      if (styled) window.clearInterval(timer);
    }, 250);
    window.setTimeout(() => window.clearInterval(timer), 120000);
  });
})();
