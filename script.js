// Show current date
function showDate() {
    const dateElement = document.getElementById("date");
    if(dateElement) {
        const today = new Date();
        dateElement.innerText = today.toLocaleDateString();
    }
}

// Call immediately
showDate();

// Show title screen only if we haven't visited dashboard yet
if (document.getElementById("title-screen")) {
    // Use sessionStorage to remember if dashboard was visited
    if (!sessionStorage.getItem("dashboardVisited")) {
        // First visit — show title screen for 2 seconds
        setTimeout(() => {
            document.getElementById("title-screen").style.display = "none";
            document.getElementById("dashboard").classList.remove("hidden");
            sessionStorage.setItem("dashboardVisited", "true");
        }, 2000);
    } else {
        // Already visited — skip title, show dashboard immediately
        document.getElementById("title-screen").style.display = "none";
        document.getElementById("dashboard").classList.remove("hidden");
    }
}
/// Render soil-moisture history with clickable entries
document.addEventListener('DOMContentLoaded', () => {
  const historyEl = document.getElementById('moisture-history');
  const verdictEl = document.getElementById('moisture-verdict');
  const imageEl = document.getElementById('moisture-image');
  if (!historyEl) return;

  // demo data — replace with your real source
  const latestMoisture = 18;
  const hasData = true;

  if (!hasData) {
    verdictEl.innerText = 'No soil moisture data yet.';
    historyEl.innerHTML = '<div class="history-entry no-data"><div class="history-content">No history available</div></div>';
    return;
  }

  const generalVerdict = latestMoisture < 20 ? 'dry' : 'ok';
  if (generalVerdict === 'dry') {
    verdictEl.innerText = 'Soil is too dry. You need to water it.';
    imageEl.src = 'images/dry-soil.png';
  } else {
    verdictEl.innerText = 'Soil moisture is adequate.';
    imageEl.src = 'images/watered-soil.png';
  }

  const history = [
    { id: 1, range: "0–5 m", value: 18, rec: "Water immediately", date: "2026-01-10", img: "images/cracked.png" },
    { id: 2, range: "5–10 m", value: 21, rec: "Increase irrigation", date: "2026-01-09", img: "images/watered-soil.png" },
    { id: 3, range: "10–15 m", value: 24, rec: "Monitor moisture", date: "2026-01-08", img: "images/watered-soil.png" },
    { id: 4, range: "15–20 m", value: 29, rec: "Moisture level acceptable", date: "2026-01-05", img: "images/watered-soil.png" }
  ];
  
  historyEl.innerHTML = '';
  history.forEach(h => {
    const div = document.createElement('div');
    div.className = `history-entry ${generalVerdict}`;
    div.dataset.id = h.id;
    // overlay + photo background
    div.style.backgroundImage = `linear-gradient(rgba(237, 14, 14, 0.28), rgba(121, 49, 49, 0.12)), url(${h.img})`;
    div.innerHTML = `
      <div class="history-content">
        <p class="range">${h.range}: ${h.value}%</p>
        <p class="rec">${h.rec}</p>
      </div>
      <div class="entry-date">${h.date}</div>
    `;
    // click handler: display this entry in main area and highlight
    div.addEventListener('click', () => {
      // update main image & verdict text to reflect clicked entry
      imageEl.src = h.img || imageEl.src;
      verdictEl.innerText = `${h.range} — ${h.value}% — ${h.rec}`;
      // highlight selected
      document.querySelectorAll('#moisture-history .history-entry').forEach(e => e.classList.remove('selected'));
      div.classList.add('selected');
    });
    historyEl.appendChild(div);
  });
 
  // Optionally select the first entry by default
  const first = historyEl.querySelector('.history-entry');
  if (first) first.click();
});
// --- Moisture history renderer (pH-like stacked layout) ---
function loadAndRenderMoistureHistory() {
  const historyEl = document.getElementById('moisture-history');
  const verdictEl = document.getElementById('moisture-verdict');
  const imageEl = document.getElementById('moisture-image');
  if (!historyEl) return;

  const latestMoisture = 18;
  const generalVerdict = latestMoisture < 20 ? 'dry' : 'ok';

  verdictEl.innerText = generalVerdict === 'dry'
    ? 'Soil is too dry. You need to water it.'
    : 'Soil moisture is adequate.';
  imageEl.src = generalVerdict === 'dry'
    ? 'images/dry-soil.png'
    : 'images/watered-soil.png';

  // load persisted or seed demo data
  let history = [];
  try { history = JSON.parse(localStorage.getItem('moistureHistory')) || []; } catch(e) { history = []; }

  if (!history.length) {
    history = [
      { id: 1, range: "0–5 m", value: 18, rec: "Water immediately", date: "2026-01-10", img: "images/cracked.png" },
      { id: 2, range: "5–10 m", value: 21, rec: "Increase irrigation", date: "2026-01-09", img: "images/watered-soil.png" },
      { id: 3, range: "10–15 m", value: 24, rec: "Monitor moisture", date: "2026-01-08", img: "images/watered-soil.png" },
      { id: 4, range: "15–20 m", value: 29, rec: "Moisture level acceptable", date: "2026-01-05", img: "images/watered-soil.png" }
    ];
    try { localStorage.setItem('moistureHistory', JSON.stringify(history)); } catch(e){}
  }

  historyEl.innerHTML = '';
  history.forEach(h => {
    const row = document.createElement('div');
    row.className = 'history-row';
    row.dataset.id = h.id;
    row.innerHTML = `
      <img src="${h.img}" class="result-image thumb" alt="${h.range}">
      <div class="row-text">
        <p class="range">${h.range}: ${h.value}%</p>
        <p class="rec">${h.rec}</p>
        <div class="entry-date small">${h.date}</div>
      </div>
      <a class="view-link" href="moisture-detail.html?id=${encodeURIComponent(h.id)}">View</a>
    `;

    // click the row to update preview (ignore clicks on the View link)
    row.addEventListener('click', (e) => {
      if (e.target.closest('.view-link')) return;
      imageEl.src = h.img || imageEl.src;
      verdictEl.innerText = `${h.range} — ${h.value}% — ${h.rec}`;
      document.querySelectorAll('#moisture-history .history-row').forEach(el => el.classList.remove('selected'));
      row.classList.add('selected');
    });

    historyEl.appendChild(row);
  });

  // select first entry by default
  const first = historyEl.querySelector('.history-row');
  if (first) first.click();
}
document.addEventListener('DOMContentLoaded', loadAndRenderMoistureHistory);
// --- PH history renderer (mirrors moisture layout) ---
function loadAndRenderPHHistory() {
  const historyEl = document.getElementById('ph-history');
  const verdictEl = document.getElementById('ph-verdict');
  const imageEl = document.getElementById('ph-image');
  if (!historyEl) return;

  const latestPH = 5.3;
  const generalVerdict = latestPH < 6 ? 'acidic' : 'ok';

  verdictEl.innerText = generalVerdict === 'acidic'
    ? 'Soil is acidic. Lime application recommended.'
    : 'Soil pH is optimal.';
  imageEl.src = generalVerdict === 'acidic'
    ? 'images/acidic-soil.png'
    : 'images/neutral-soil.png';

  // load persisted or seed demo data
  let history = [];
  try { history = JSON.parse(localStorage.getItem('phHistory')) || []; } catch(e) { history = []; }

  if (!history.length) {
    history = [
      { id: 1, range: "0–5 m", value: 5.3, rec: "Apply agricultural lime", date: "2026-01-10", img: "images/lime.png" },
      { id: 2, range: "5–10 m", value: 5.6, rec: "Lime recommended", date: "2026-01-09", img: "images/lime.png" },
      { id: 3, range: "10–15 m", value: 6.1, rec: "Suitable for crops", date: "2026-01-08", img: "images/neutral-soil.png" }
    ];
    try { localStorage.setItem('phHistory', JSON.stringify(history)); } catch(e){}
  }

  historyEl.innerHTML = '';
  history.forEach(h => {
    const row = document.createElement('div');
    row.className = 'history-row';
    row.dataset.id = h.id;
    row.innerHTML = `
      <img src="${h.img}" class="result-image thumb" alt="${h.range}">
      <div class="row-text">
        <p class="range">${h.range}: pH ${h.value}</p>
        <p class="rec">${h.rec}</p>
        <div class="entry-date small">${h.date}</div>
      </div>
      <a class="view-link" href="ph-detail.html?id=${encodeURIComponent(h.id)}">View</a>
    `;

    row.addEventListener('click', (e) => {
      if (e.target.closest('.view-link')) return;
      imageEl.src = h.img || imageEl.src;
      verdictEl.innerText = `${h.range} — pH ${h.value} — ${h.rec}`;
      document.querySelectorAll('#ph-history .history-row').forEach(el => el.classList.remove('selected'));
      row.classList.add('selected');
    });

    historyEl.appendChild(row);
  });

  const first = historyEl.querySelector('.history-row');
  if (first) first.click();
}
document.addEventListener('DOMContentLoaded', loadAndRenderPHHistory);