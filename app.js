
/* Stopwatch elements */
const swDisplay = document.getElementById("sw-display");
const swStartBtn = document.getElementById("sw-start");
const swPauseBtn = document.getElementById("sw-pause");
const swResetBtn = document.getElementById("sw-reset");
const swLapBtn = document.getElementById("sw-lap");
const swLapsList = document.getElementById("sw-laps");

/* Timer elements */
const tmDisplay = document.getElementById("tm-display");
const tmHours = document.getElementById("tm-hours");
const tmMinutes = document.getElementById("tm-minutes");
const tmSeconds = document.getElementById("tm-seconds");
const tmStartBtn = document.getElementById("tm-start");
const tmPauseBtn = document.getElementById("tm-pause");
const tmResetBtn = document.getElementById("tm-reset");

/* ========= State ========= */
const timerFinishedModal = new bootstrap.Modal(
  document.getElementById("timerFinishedModal")
); 
/* Stopwatch state */
let swInterval = null;
let swStartTs = 0; 
let swElapsed = 0;
let swRunning = false;
let swLapRecords = [];

/* Timer state */
let tmInterval = null;
let tmRemaining = 0; 
let tmRunning = false;
let tmTotal = 0; 

/* ========= Utilities ========= */
function pad(n, size = 2) {
  return String(n).padStart(size, "0");
}

/* Format stopwatch */
function formatStopwatch(ms) {
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  const msRem = ms % 1000;
  return `${pad(h)}:${pad(m)}:${pad(s)}:${pad(msRem, 3)}`;
}

/* Format time*/
function formatTimer(ms) {
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}

/* STOPWATCH FUNCTIONS*/

/* Start stopwatch */
function swStart() {
  if (swRunning) return;
  swRunning = true;
  swStartTs = Date.now() - swElapsed;
  swInterval = setInterval(() => {
    swElapsed = Date.now() - swStartTs;
    swDisplay.textContent = formatStopwatch(swElapsed);
  }, 33);
  swStartBtn.disabled = true;
  swPauseBtn.disabled = false;
  swLapBtn.disabled = false;
}

/* Pause stopwatch */
function swPause() {
  if (!swRunning) return;
  swRunning = false;
  clearInterval(swInterval);
  swInterval = null;
  swPauseBtn.disabled = true;
  swStartBtn.disabled = false;
}

/* Reset stopwatch */
function swReset() {
  swPause();
  swElapsed = 0;
  swStartTs = 0;
  swLapRecords = [];
  swDisplay.textContent = formatStopwatch(0);
  renderSwLaps();
  swLapBtn.disabled = true;
  swStartBtn.disabled = false;
}

/* Lap recording */
function swLap() {
  if (!swRunning) return;
  swLapRecords.push(swElapsed);
  renderSwLaps();
}

function renderSwLaps() {
  swLapsList.innerHTML = "";
  if (swLapRecords.length === 0) {
    const li = document.createElement("li");
    li.className = "list-group-item text-muted";
    li.textContent = "No laps recorded.";
    swLapsList.appendChild(li);
    return;
  }
  swLapRecords.forEach((cum, idx) => {
    const li = document.createElement("li");
    li.className =
      "list-group-item d-flex justify-content-between align-items-center";
    li.innerHTML = `<div>Lap ${idx + 1}</div><div>${formatStopwatch(
      cum
    )}</div>`;
    swLapsList.appendChild(li);
  });
}

/* TIMER FUNCTIONS */

/* Parse inputs HH/MM/SS into milliseconds */
function parseTimerInputs() {
  const h = Math.max(0, parseInt(tmHours.value) || 0);
  const m = Math.max(0, parseInt(tmMinutes.value) || 0);
  const s = Math.max(0, parseInt(tmSeconds.value) || 0);
  return h * 3600000 + m * 60000 + s * 1000;
}


/* Start countdown timer */
function tmStart() {
  if (tmRunning) return;

  // Clear any previous error styling
  tmHours.classList.remove("input-error");
  tmMinutes.classList.remove("input-error");
  tmSeconds.classList.remove("input-error");

  // New validation for hours 
  if (Number(tmHours.value) < 0) {
    tmHours.value = 0;
  }

 
  if (tmRemaining === 0) {
    tmTotal = parseTimerInputs();
    if (tmTotal <= 0) {
      tmHours.classList.add("input-error");
      tmMinutes.classList.add("input-error");
      tmSeconds.classList.add("input-error");

      const card = tmDisplay.closest(".card");
      if (card) {
        card.classList.add("timer-finish"); 
        setTimeout(() => card.classList.remove("timer-finish"), 1500);
      }

      
      return;
    }
    tmRemaining = tmTotal;
  }

  tmRunning = true;
  tmStartBtn.disabled = true;
  tmPauseBtn.disabled = false;

  tmInterval = setInterval(() => {
    tmRemaining = Math.max(0, tmRemaining - 1000);
    tmDisplay.textContent = formatTimer(tmRemaining);
    if (tmRemaining <= 0) {
      tmFinish();
    }
  }, 1000); 
}

/* Pause timer */
function tmPause() {
  if (!tmRunning) return;
  tmRunning = false;
  clearInterval(tmInterval);
  tmInterval = null;
  tmPauseBtn.disabled = true;
  tmStartBtn.disabled = false;
}

/* Reset timer */
function tmReset() {
  tmPause();
  tmRemaining = 0;
  tmTotal = 0;
  tmDisplay.textContent = formatTimer(0);
}

/* On timer finish  animation */
function tmFinish() {
  tmPause();
  tmRemaining = 0;
  tmDisplay.textContent = formatTimer(0);

  // animation on parent card 
  const card = tmDisplay.closest(".card");
  if (card) {
    card.classList.add("timer-finish");
    setTimeout(() => card.classList.remove("timer-finish"), 3000);
  }

  timerFinishedModal.show(); 
}

/* Bind events */
/* Stopwatch binds */
swStartBtn.addEventListener("click", swStart);
swPauseBtn.addEventListener("click", swPause);
swResetBtn.addEventListener("click", swReset);
swLapBtn.addEventListener("click", swLap);

/* Timer binds */
tmStartBtn.addEventListener("click", tmStart);
tmPauseBtn.addEventListener("click", tmPause);
tmResetBtn.addEventListener("click", tmReset);

/* keep minutes/seconds valid range 0..59 */
tmMinutes.addEventListener("input", () => {
  if (Number(tmMinutes.value) > 59) tmMinutes.value = 59;
  if (Number(tmMinutes.value) < 0) tmMinutes.value = 0;
});
tmSeconds.addEventListener("input", () => {
  if (Number(tmSeconds.value) > 59) tmSeconds.value = 59;
  if (Number(tmSeconds.value) < 0) tmSeconds.value = 0;
});

/* Initialize displays */
swReset();
tmReset();

/* cleanup on unload */
window.addEventListener("beforeunload", () => {
  if (swInterval) clearInterval(swInterval);
  if (tmInterval) clearInterval(tmInterval);
});
