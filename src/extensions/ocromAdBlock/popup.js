const byId = id => document.getElementById(id);
const api = window.horizonExtension.adblock;
function render(s) {
  if (!s || s.error) throw new Error(s?.error || 'Unavailable');
  byId('status').textContent = (s.site || 'No website selected') + ' · ' + s.count + ' requests blocked this session';
  byId('enabled').checked = s.enabled;
  byId('site').checked = s.allowed;
  byId('site').disabled = !s.site;
  byId('auto').checked = s.autoUpdate;
  byId('rules').value = s.custom;
}
async function run(action, value) {
  try { render(await api(action, value)); }
  catch (error) { byId('status').textContent = error.message; }
}
byId('enabled').onchange = e => run('enabled', e.target.checked);
byId('site').onchange = e => run('site', e.target.checked);
byId('auto').onchange = e => run('autoUpdate', e.target.checked);
byId('update').onclick = () => run('update');
byId('save').onclick = () => run('custom', byId('rules').value);
run('status');
