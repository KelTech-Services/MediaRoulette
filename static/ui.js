'use strict';
const byId = id => document.getElementById(id);
const theme = byId('default_theme');
const toggle = byId('theme-toggle');
function applyTheme(value, save) {
  document.documentElement.className = value;
  if (theme) theme.value = value;
  toggle.title = 'Switch to ' + (value === 'dark' ? 'light' : 'dark') + ' theme';
  toggle.setAttribute('aria-label', toggle.title);
  if (save) try { localStorage.setItem('theme', value); } catch {}
}
applyTheme(document.documentElement.className, false);
toggle.onclick = () => applyTheme(document.documentElement.className === 'dark' ? 'light' : 'dark', true);
if (theme) theme.onchange = () => applyTheme(theme.value, true);
for (const btn of document.querySelectorAll('[data-show]')) {
  btn.onclick = () => {
    const input = byId(btn.dataset.show);
    const reveal = input.type === 'password';
    input.type = reveal ? 'text' : 'password';
    btn.textContent = reveal ? 'Hide' : 'Show';
    btn.setAttribute('aria-pressed', String(reveal));
  };
}
for (const img of document.querySelectorAll('.poster img')) {
  img.onerror = () => img.hidden = true;
  if (img.complete && !img.naturalWidth) img.hidden = true;
}
const spin = byId('spin-btn');
if (spin) {
  const caption = spin.querySelector('span'), original = caption.textContent;
  if (matchMedia('(max-width: 760px)').matches) byId('filters').open = false;
  byId('spin-form').addEventListener('submit', e => {
    if (e.submitter && e.submitter !== spin) return;
    if (spin.disabled) { e.preventDefault(); return; }
    spin.disabled = true;
    caption.textContent = 'Spinning…';
  });
  byId('keyword').addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); spin.click(); }
  });
  addEventListener('pageshow', () => { spin.disabled = false; caption.textContent = original; });
}
const server = byId('plex_server_url');
if (server) {
  let revision = 0;
  const status = byId('library-status');
  async function refresh() {
    const current = ++revision;
    byId('save').disabled = true;
    status.textContent = 'Loading libraries…';
    const groups = document.querySelectorAll('[data-library]');
    for (const group of groups) group.replaceChildren();
    try {
      const res = await fetch('/api/server_libraries/' + encodeURIComponent(server.value));
      const data = await res.json();
      if (current !== revision) return;
      if (!res.ok || !Array.isArray(data.libraries)) throw Error();
      for (const group of groups) {
        for (const lib of data.libraries) {
          const label = document.createElement('label'), box = document.createElement('input');
          label.className = 'check';
          box.type = 'checkbox'; box.name = group.dataset.library; box.value = lib.title;
          const title = document.createElement('span');
          title.textContent = lib.title;
          label.append(box, title); group.append(label);
        }
      }
      status.textContent = data.libraries.length ? '' : 'No libraries on this server.';
      byId('save').disabled = !data.libraries.length;
    } catch {
      if (current !== revision) return;
      const retry = document.createElement('button');
      retry.type = 'button'; retry.onclick = refresh; retry.textContent = 'Retry';
      status.replaceChildren('Could not load libraries. ', retry);
    }
  }
  server.onchange = refresh;
  byId('settings').onsubmit = e => { if (byId('save').disabled) e.preventDefault(); };
}
const countdown = byId('countdown');
if (countdown) {
  const deadline = Date.now() + Number(countdown.dataset.seconds) * 1000;
  const pairing = byId('pairing');
  let pending = false;
  function tick() {
    const seconds = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
    countdown.textContent = [Math.floor(seconds/60), seconds%60].map(n=>String(n).padStart(2,'0')).join(':');
    if (!seconds) {
      clearInterval(timer); clearInterval(poll);
      pairing.textContent = 'Code expired. Refresh the code to try again.';
    }
  }
  const timer = setInterval(tick, 1000);
  const poll = setInterval(async () => {
    if (pending || Date.now() >= deadline) return;
    pending = true;
    try {
      const response = await fetch('/plex_poll');
      const data = await response.json();
      if (data.status === 'success') { clearInterval(timer); clearInterval(poll); location.assign('/settings'); }
      else if (Date.now() < deadline) pairing.textContent = data.status === 'error' ? (data.message || 'Could not connect to Plex.') : 'Waiting for authorization…';
    } catch { if (Date.now() < deadline) pairing.textContent = 'Connection interrupted. Retrying…'; }
    finally { pending = false; }
  }, 4000);
  tick();
}
