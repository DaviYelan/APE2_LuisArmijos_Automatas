// ═══════════════════════════════════════════════
//  TAB NAVIGATION
// ═══════════════════════════════════════════════
const tabBtns = document.querySelectorAll('.tab-btn');
const panels  = document.querySelectorAll('.panel');

tabBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const target = btn.dataset.tab;
    tabBtns.forEach(b => b.classList.remove('active'));
    panels.forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(`tab-${target}`).classList.add('active');
  });
});

// ═══════════════════════════════════════════════
//  UTILITY HELPERS
// ═══════════════════════════════════════════════
const API = '';  // mismo origen (Flask sirve el HTML)

function showLoading(boxId) {
  const box = document.getElementById(boxId);
  box.classList.add('visible');
  box.innerHTML = `<div class="loading"><div class="spinner"></div> Procesando...</div>`;
}

function showError(boxId, msg) {
  const box = document.getElementById(boxId);
  box.classList.add('visible');
  box.innerHTML = `<p class="error-msg">⚠ ${msg}</p>`;
}

async function callApi(endpoint, body) {
  const res = await fetch(`${API}/api/${endpoint}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  return res.json();
}

function renderTags(arr, containerId, label = '') {
  const box = document.getElementById(containerId);
  let html = '';
  if (label) html += `<p class="section-label">${label}</p>`;
  html += `<div class="tags-wrap">`;
  arr.forEach(t => {
    const display = t === '' ? 'ε' : t;
    const cls     = t === '' ? 'tag epsilon' : 'tag';
    html += `<span class="${cls}">${display}</span>`;
  });
  html += `</div>`;
  return html;
}

function statChips(...pairs) {
  let html = `<div class="result-stats">`;
  pairs.forEach(([label, val]) => {
    html += `<span class="stat-chip">${label}: <strong>${val}</strong></span>`;
  });
  html += `</div>`;
  return html;
}

// ═══════════════════════════════════════════════
//  1. GENERACIÓN DE CADENAS
// ═══════════════════════════════════════════════
async function runGenerarCadenas() {
  const alfabetoRaw = document.getElementById('gen-alfabeto').value.trim();
  const maxLen      = parseInt(document.getElementById('gen-maxlen').value);
  const boxId       = 'gen-result';

  if (!alfabetoRaw) return showError(boxId, 'Ingresa un alfabeto.');

  // Soporte: "ab" => ['a','b']  ó  "a,b,c" => ['a','b','c']
  const alfabeto = alfabetoRaw.includes(',')
    ? alfabetoRaw.split(',').map(s => s.trim()).filter(Boolean)
    : alfabetoRaw.split('').filter(Boolean);

  showLoading(boxId);

  try {
    const data = await callApi('generar_cadenas', { alfabeto, max_len: maxLen });
    if (data.error) return showError(boxId, data.error);

    const box = document.getElementById(boxId);
    box.innerHTML =
      statChips(['Alfabeto', `{${alfabeto.join(', ')}}`], ['Longitud máx.', maxLen], ['Total cadenas', data.cantidad]) +
      renderTags(data.resultado, null, 'Cadenas generadas (Σ*)');

    // Replace placeholder div tags-wrap already in innerHTML
    box.querySelector('.tags-wrap') || renderTagsInto(box, data.resultado);
  } catch(e) {
    showError(boxId, 'Error de conexión con el servidor.');
  }
}

function renderTagsInto(container, arr) {
  const wrap = document.createElement('div');
  wrap.className = 'tags-wrap';
  arr.forEach(t => {
    const s = document.createElement('span');
    s.className = t === '' ? 'tag epsilon' : 'tag';
    s.textContent = t === '' ? 'ε' : t;
    wrap.appendChild(s);
  });
  container.appendChild(wrap);
}

// override renderTags to actually return + insert properly
async function runGenerarCadenas() {
  const alfabetoRaw = document.getElementById('gen-alfabeto').value.trim();
  const maxLen      = parseInt(document.getElementById('gen-maxlen').value);
  const boxId       = 'gen-result';
  if (!alfabetoRaw) return showError(boxId, 'Ingresa un alfabeto.');
  const alfabeto = alfabetoRaw.includes(',')
    ? alfabetoRaw.split(',').map(s => s.trim()).filter(Boolean)
    : alfabetoRaw.split('').filter(Boolean);
  showLoading(boxId);
  try {
    const data = await callApi('generar_cadenas', { alfabeto, max_len: maxLen });
    if (data.error) return showError(boxId, data.error);
    const box = document.getElementById(boxId);
    box.innerHTML =
      statChips(['Alfabeto', `{${alfabeto.join(', ')}}`], ['Longitud máx.', maxLen], ['Total cadenas', data.cantidad]) +
      buildTagsHTML(data.resultado, 'Cadenas generadas (incluyendo ε)');
  } catch(e) { showError(boxId, 'Error de conexión.'); }
}

function buildTagsHTML(arr, label = '') {
  let html = label ? `<p class="section-label">${label}</p>` : '';
  html += `<div class="tags-wrap">`;
  arr.forEach(t => {
    html += `<span class="${t === '' ? 'tag epsilon' : 'tag'}">${t === '' ? 'ε' : t}</span>`;
  });
  html += `</div>`;
  return html;
}

// ═══════════════════════════════════════════════
//  2. PERTENENCIA
// ═══════════════════════════════════════════════
async function runPertenencia() {
  const cadena   = document.getElementById('per-cadena').value.trim();
  const lenguaje = document.getElementById('per-lenguaje').value.trim();
  const boxId    = 'per-result';
  if (!lenguaje) return showError(boxId, 'Ingresa el lenguaje L.');
  showLoading(boxId);
  try {
    const data = await callApi('pertenencia', { cadena, lenguaje });
    const box  = document.getElementById(boxId);
    const verdictClass = data.pertenece ? 'yes' : 'no';
    const verdictText  = data.pertenece
      ? `✓ "${cadena || 'ε'}" ∈ L`
      : `✗ "${cadena || 'ε'}" ∉ L`;
    box.innerHTML =
      `<div class="verdict ${verdictClass}">${verdictText}</div>` +
      statChips(['Cadena buscada', cadena || 'ε'], ['Resultado', data.pertenece ? 'PERTENECE' : 'NO PERTENECE']) +
      buildTagsHTML(data.lenguaje, 'Lenguaje L');
  } catch(e) { showError(boxId, 'Error de conexión.'); }
}

// ═══════════════════════════════════════════════
//  3. UNIÓN
// ═══════════════════════════════════════════════
async function runUnion() {
  const L1    = document.getElementById('uni-L1').value.trim();
  const L2    = document.getElementById('uni-L2').value.trim();
  const boxId = 'uni-result';
  if (!L1 || !L2) return showError(boxId, 'Ambos lenguajes son requeridos.');
  showLoading(boxId);
  try {
    const data = await callApi('union', { L1, L2 });
    const box  = document.getElementById(boxId);
    box.innerHTML =
      statChips(['|L1|', data.L1.length], ['|L2|', data.L2.length], ['|L1 ∪ L2|', data.resultado.length]) +
      buildTagsHTML(data.L1, 'L1') +
      buildTagsHTML(data.L2, 'L2') +
      buildTagsHTML(data.resultado, 'L1 ∪ L2');
  } catch(e) { showError(boxId, 'Error de conexión.'); }
}

// ═══════════════════════════════════════════════
//  4. CONCATENACIÓN
// ═══════════════════════════════════════════════
async function runConcatenacion() {
  const L1    = document.getElementById('con-L1').value.trim();
  const L2    = document.getElementById('con-L2').value.trim();
  const boxId = 'con-result';
  if (!L1 || !L2) return showError(boxId, 'Ambos lenguajes son requeridos.');
  showLoading(boxId);
  try {
    const data = await callApi('concatenacion', { L1, L2 });
    const box  = document.getElementById(boxId);
    box.innerHTML =
      statChips(['|L1|', data.L1.length], ['|L2|', data.L2.length], ['|L1·L2|', data.resultado.length]) +
      buildTagsHTML(data.L1, 'L1') +
      buildTagsHTML(data.L2, 'L2') +
      buildTagsHTML(data.resultado, 'L1 · L2 (concatenación)');
  } catch(e) { showError(boxId, 'Error de conexión.'); }
}

// ═══════════════════════════════════════════════
//  5. KLEENE STAR
// ═══════════════════════════════════════════════
async function runKleeneStar() {
  const L       = document.getElementById('kstar-L').value.trim();
  const maxIter = parseInt(document.getElementById('kstar-iter').value);
  const boxId   = 'kstar-result';
  if (!L) return showError(boxId, 'Ingresa el lenguaje L.');
  showLoading(boxId);
  try {
    const data = await callApi('kleene_star', { L, max_iter: maxIter });
    if (data.error) return showError(boxId, data.error);
    const box = document.getElementById(boxId);
    box.innerHTML =
      statChips(['Iteraciones', maxIter], ['|L*|', data.cantidad]) +
      buildTagsHTML(data.resultado, 'L* (cero o más repeticiones, incluye ε)');
  } catch(e) { showError(boxId, 'Error de conexión.'); }
}

// ═══════════════════════════════════════════════
//  6. KLEENE PLUS
// ═══════════════════════════════════════════════
async function runKleenePlus() {
  const L       = document.getElementById('kplus-L').value.trim();
  const maxIter = parseInt(document.getElementById('kplus-iter').value);
  const boxId   = 'kplus-result';
  if (!L) return showError(boxId, 'Ingresa el lenguaje L.');
  showLoading(boxId);
  try {
    const data = await callApi('kleene_plus', { L, max_iter: maxIter });
    if (data.error) return showError(boxId, data.error);
    const box = document.getElementById(boxId);
    box.innerHTML =
      statChips(['Iteraciones', maxIter], ['|L⁺|', data.cantidad]) +
      buildTagsHTML(data.resultado, 'L⁺ (una o más repeticiones, sin ε)');
  } catch(e) { showError(boxId, 'Error de conexión.'); }
}

// ═══════════════════════════════════════════════
//  7. CRECIMIENTO DEL LENGUAJE
// ═══════════════════════════════════════════════
let growthChart = null;

async function runCrecimiento() {
  const L     = document.getElementById('crec-L').value.trim();
  const boxId = 'crec-result';
  if (!L) return showError(boxId, 'Ingresa el lenguaje L.');
  showLoading(boxId);
  try {
    const data = await callApi('crecimiento', { L });
    if (data.error) return showError(boxId, data.error);

    const maxCnt = Math.max(...data.datos.map(d => d.cantidad));
    const box    = document.getElementById(boxId);

    let tableHTML = `
      <table class="growth-table">
        <thead>
          <tr>
            <th>Iter.</th>
            <th>|L*|</th>
            <th class="bar-cell">Crecimiento relativo</th>
            <th>Muestra (hasta 10)</th>
          </tr>
        </thead>
        <tbody>`;

    data.datos.forEach(row => {
      const pct   = maxCnt > 0 ? (row.cantidad / maxCnt * 100).toFixed(1) : 0;
      const sample = row.cadenas.slice(0, 10).map(t => t === '' ? 'ε' : t).join(', ');
      tableHTML += `
        <tr>
          <td><span class="iter-num">${row.iteracion}</span></td>
          <td><span class="count-num">${row.cantidad}</span></td>
          <td class="bar-cell">
            <div class="bar-bg"><div class="bar-fill" style="width:${pct}%"></div></div>
          </td>
          <td style="font-size:11px; color:var(--text-muted)">${sample}</td>
        </tr>`;
    });

    tableHTML += `</tbody></table>`;
    box.innerHTML = tableHTML;

    // Chart
    const canvas = document.getElementById('crec-chart');
    canvas.style.display = 'block';
    if (growthChart) growthChart.destroy();
    growthChart = new Chart(canvas, {
      type: 'line',
      data: {
        labels: data.datos.map(d => `i=${d.iteracion}`),
        datasets: [{
          label: '|L*| acumulado',
          data: data.datos.map(d => d.cantidad),
          borderColor: '#00e5ff',
          backgroundColor: 'rgba(0,229,255,.08)',
          pointBackgroundColor: '#7b61ff',
          pointRadius: 5,
          tension: .35,
          fill: true
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: { labels: { color: '#6b7a99', font: { family: 'Space Mono', size: 11 } } }
        },
        scales: {
          x: { ticks: { color: '#6b7a99' }, grid: { color: '#1e2a45' } },
          y: { ticks: { color: '#6b7a99' }, grid: { color: '#1e2a45' } }
        }
      }
    });

  } catch(e) { showError(boxId, 'Error de conexión.'); }
}