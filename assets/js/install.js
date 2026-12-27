// "Install OTA Arcade": native prompt where the browser offers one, plain
// step-by-step help everywhere else. No service worker, no nagging: the
// button sits quietly in the footer and is hidden once installed or when the
// site is shown inside another page (e.g. a preview frame).

export function installPlatform(nav = globalThis.navigator ?? {}) {
  const ua = nav.userAgent ?? '';
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && (nav.maxTouchPoints ?? 0) > 1);
  if (ios) return /CriOS|FxiOS|EdgiOS/.test(ua) ? 'ios-other' : 'ios-safari';
  if (/Android/.test(ua)) return 'android';
  if (/Firefox\//.test(ua)) return 'desktop-firefox';
  if (/Safari\//.test(ua) && !/Chrome\/|Chromium\/|Edg\//.test(ua)) return 'desktop-safari';
  return 'desktop';
}

export const INSTALL_STEPS = Object.freeze({
  'ios-safari': ['Tap the Share button (the square with an arrow) in Safari’s toolbar.', 'Scroll down and tap “Add to Home Screen”.', 'Check that “Open as Web App” is on (if shown), then tap Add.'],
  'ios-other': ['Tap the Share button in the address bar.', 'Tap “Add to Home Screen”. If you don’t see it, open this page in Safari and use Share there.', 'Tap Add.'],
  android: ['Open the browser menu (⋮).', 'Tap “Install app” or “Add to Home screen”.', 'Confirm.'],
  'desktop-safari': ['In the menu bar, choose File → Add to Dock.', 'Click Add.'],
  'desktop-firefox': ['Firefox can’t install web apps. Bookmark this page, or open it in Chrome, Edge or Safari to install.'],
  desktop: ['Look for the install icon at the right of the address bar, or open the browser menu.', 'Choose “Install OTA Arcade” (it may be under “Cast, save and share”).', 'Click Install.'],
});

export function isStandalone(win = globalThis) {
  return win.matchMedia?.('(display-mode: standalone)').matches === true || win.navigator?.standalone === true;
}

function isFramed(win) {
  try { return win.top !== win.self; } catch { return true; }
}

/** Wire the footer button and help dialog. Returns the state it settled in. */
export function setupInstall(win = window) {
  const doc = win.document;
  const slot = doc.querySelector('[data-install-slot]');
  if (!slot || isStandalone(win) || isFramed(win)) return 'hidden';

  let deferred = null;
  const platform = installPlatform(win.navigator);
  const button = doc.createElement('button');
  button.type = 'button';
  button.className = 'install-btn';
  button.textContent = 'Install OTA Arcade';
  slot.append(button);

  const dialog = doc.createElement('dialog');
  dialog.className = 'install-dialog';
  dialog.setAttribute('aria-labelledby', 'install-title');
  const h = doc.createElement('h2');
  h.id = 'install-title';
  h.textContent = 'Add OTA Arcade to your home screen';
  const intro = doc.createElement('p');
  intro.textContent = 'It opens like an app, straight to the games. Nothing to sign up for, and you can remove it any time.';
  const ol = doc.createElement('ol');
  for (const step of INSTALL_STEPS[platform]) {
    const li = doc.createElement('li');
    li.textContent = step;
    ol.append(li);
  }
  const close = doc.createElement('button');
  close.type = 'button';
  close.className = 'btn btn--ghost';
  close.textContent = 'Close';
  close.addEventListener('click', () => dialog.close());
  dialog.append(h, intro, ol, close);
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); }); // tap backdrop
  doc.body.append(dialog);

  win.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; });
  win.addEventListener('appinstalled', () => { button.hidden = true; deferred = null; if (dialog.open) dialog.close(); });

  button.addEventListener('click', async () => {
    if (deferred) {
      const prompt = deferred;
      deferred = null;
      try {
        await prompt.prompt();
        await prompt.userChoice;
        return;
      } catch { /* fall through to manual help */ }
    }
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
  });
  return 'ready';
}
