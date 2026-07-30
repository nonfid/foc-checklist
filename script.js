document.addEventListener('DOMContentLoaded', () => {
  loadState();
  updateProgress();
  document.querySelectorAll('.cb').forEach(cb => cb.addEventListener('change', updateProgress));
});

function updateProgress() {
  const cbs = document.querySelectorAll('.cb');
  const total = cbs.length;
  const done = [...cbs].filter(cb => cb.checked).length;
  document.getElementById('doneCount').textContent = done;
  document.getElementById('totalCount').textContent = total;
  const pct = total ? Math.round(done / total * 100) : 0;
  document.getElementById('progressFill').style.width = pct + '%';
  cbs.forEach(cb => cb.closest('.task').classList.toggle('done', cb.checked));
}

function addExtraRow() {
  const div = document.createElement('div');
  div.className = 'extra-row';
  div.innerHTML =
    '<input type="text" placeholder="Treść zadania" class="extra-text">' +
    '<input type="text" placeholder="Osoba" class="extra-person">' +
    '<select class="extra-status"><option value="">☐</option><option value="done">☑</option></select>' +
    '<button type="button" class="remove-btn" onclick="this.parentElement.remove()">✕</button>';
  document.getElementById('extraTasks').appendChild(div);
}

function printForm() {
  const data = document.getElementById('data').value;
  const salon = document.getElementById('salon').value;
  const wypelnil = document.getElementById('wypelnil').value;
  const zmianaEl = document.getElementById('zmiana');
  const zmiana = zmianaEl.options[zmianaEl.selectedIndex].text;
  if (!data || !salon || !wypelnil) { alert('Wypełnij datę, salon i osobę.'); return; }
  window.print();
}

function resetForm() {
  if (!confirm('Wyczyścić wszystkie zaznaczenia?')) return;
  document.querySelectorAll('.cb').forEach(cb => cb.checked = false);
  document.querySelectorAll('.extra-row').forEach((r, i) => { if (i > 0) r.remove(); });
  document.querySelectorAll('.extra-row input').forEach(inp => inp.value = '');
  document.querySelectorAll('.extra-row select').forEach(sel => sel.selectedIndex = 0);
  updateProgress();
  localStorage.removeItem('foc_checklist');
}

function saveState() {
  const cbs = [...document.querySelectorAll('.cb')].map(cb => cb.checked);
  const extras = [...document.querySelectorAll('#extraTasks .extra-row')].map(row => ({
    text: row.querySelector('.extra-text').value,
    person: row.querySelector('.extra-person').value,
    status: row.querySelector('.extra-status').value
  }));
  const state = {
    data: document.getElementById('data').value,
    salon: document.getElementById('salon').value,
    wypelnil: document.getElementById('wypelnil').value,
    zmiana: document.getElementById('zmiana').value,
    cbs, extras
  };
  localStorage.setItem('foc_checklist', JSON.stringify(state));
  alert('Stan zapisany w przeglądarce.');
}

function loadState() {
  const raw = localStorage.getItem('foc_checklist');
  if (!raw) return;
  try {
    const state = JSON.parse(raw);
    if (state.data) document.getElementById('data').value = state.data;
    if (state.salon) document.getElementById('salon').value = state.salon;
    if (state.wypelnil) document.getElementById('wypelnil').value = state.wypelnil;
    if (state.zmiana) document.getElementById('zmiana').value = state.zmiana;
    if (state.cbs) {
      const cbs = document.querySelectorAll('.cb');
      state.cbs.forEach((val, i) => { if (cbs[i]) cbs[i].checked = val; });
    }
    if (state.extras && state.extras.length > 1) {
      for (let i = 1; i < state.extras.length; i++) addExtraRow();
      const rows = document.querySelectorAll('#extraTasks .extra-row');
      state.extras.forEach((e, i) => {
        if (rows[i]) {
          rows[i].querySelector('.extra-text').value = e.text || '';
          rows[i].querySelector('.extra-person').value = e.person || '';
          rows[i].querySelector('.extra-status').value = e.status || '';
        }
      });
    }
  } catch(e) {}
}
