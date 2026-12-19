// 第19週：タイマー/ストップウォッチアプリ - 設計と基本実装（開始コード）
// ここから一緒に実装していきます
const displayEl = document.getElementById("display") as HTMLDivElement;
const startBtn = document.getElementById("startBtn") as HTMLButtonElement;
const stopBtn = document.getElementById("stopBtn") as HTMLButtonElement;
const resetBtn = document.getElementById("resetBtn") as HTMLButtonElement;
const stopwatchModeBtn = document.getElementById("stopwatchMode") as HTMLButtonElement;
const timerModeBtn = document.getElementById("timerMode") as HTMLButtonElement;
const minutesInput = document.getElementById("minutes") as HTMLInputElement;
const secondsInput = document.getElementById("seconds") as HTMLInputElement;
const setTimerBtn = document.getElementById("setTimerBtn") as HTMLButtonElement;
const lapBtn = document.getElementById("lapBtn") as HTMLButtonElement;
const lapList = document.getElementById("lapList") as HTMLUListElement;

let isRunning: boolean = false;
let elapsedTime: number = 0;
let intervalId: number | null = null;
let timerDuration: number = 0;
let remainingTime: number = 0;
type Mode = "stopwatch" | "timer";
let mode: Mode = "stopwatch";
let laps: Lap[] = [];
let lapCounter: number = 1;

function formatTime(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  return [hours, minutes, secs]
    .map(n => String(n).padStart(2, "0"))
    .join(":");
}

function start(): void {
  if (isRunning) return;

  isRunning = true;

  intervalId = window.setInterval(() => {
    if (mode === "stopwatch") {
      elapsedTime++;
    } else {
      remainingTime--;

      if (remainingTime <= 0) {
        stop();
        remainingTime = 0;
        playAlarm();
      }
    }
    updateDisplay();
  }, 1000);

  updateButtons();
}

function updateDisplay(): void {
  const time = mode === "stopwatch" ? elapsedTime :remainingTime;
  displayEl.textContent = formatTime(time);

  if (mode === "timer" && remainingTime <= 10 && remainingTime > 0) {
    displayEl.classList.add("warning");
  } else {
    displayEl.classList.remove("warning");
  }
}

updateDisplay();

function stop():void {
  if (!isRunning) return;

  isRunning = false;
  
  if (intervalId !== null) {
    clearInterval(intervalId);
    intervalId = null;
  }

  updateButtons();
}

function reset(): void {
  stop();

  if (mode === "stopwatch") {
    elapsedTime = 0;
    laps = [];
    lapCounter = 1;
    renderLaps();
    saveLaps();
  } else {
    remainingTime = timerDuration;
  }
  
  updateDisplay();
  updateButtons();
}

function updateButtons(): void {
  if (isRunning) {
    startBtn.disabled = true;
    stopBtn.disabled = false;
    resetBtn.disabled = true;
    lapBtn.disabled = false;
    setTimerBtn.disabled = true;
  } else {
    startBtn.disabled = false;
    stopBtn.disabled = true;
    resetBtn.disabled = (mode === "stopwatch" ? elapsedTime === 0 : remainingTime === 0);
    lapBtn.disabled = true;
    setTimerBtn.disabled = false;
  }
}

function setTimer():void {
  const minutes = parseInt(minutesInput.value);
  const seconds = parseInt(secondsInput.value);

  if (isNaN(minutes) || isNaN(seconds)) {
    alert("数値を入力してください");
    return;
  }

  if (minutes < 0 || seconds < 0) {
    alert("正の数を入力してください");
    return;
  }

  if (minutes === 0 && seconds === 0) {
    alert("0より大きい時間を設定してください");
    return;
  }

  timerDuration = minutes * 60 + seconds;
  remainingTime = timerDuration;
  updateDisplay();
}

function playAlarm(): void {
  alert("⏰ 時間です！");
}

function switchMode(newMode: Mode): void {
  if (isRunning) {
    alert("停止してからモードを切り替えてください");
    return;
  }

  mode = newMode;
  reset();
  updateUI();
}

function updateUI(): void {
  if (mode === "stopwatch") {
    document.getElementById("timerSettings")!.style.display = "none";
    document.getElementById("laps")!.style.display = "block";
    stopwatchModeBtn.classList.add("active");
    timerModeBtn.classList.remove("active");
  } else {
    document.getElementById("timerSettings")!.style.display = "block";
    document.getElementById("laps")!.style.display = "none";
    stopwatchModeBtn.classList.remove("active");
    timerModeBtn.classList.add("active");
  }
  updateDisplay();
  updateButtons();
}

interface Lap {
  id: number;
  time: number;
  lapTime: number;
}

function recordLap(): void {
  if (!isRunning || mode !== "stopwatch") return;

  const lapTime = laps.length === 0 ? elapsedTime : elapsedTime - laps[laps.length - 1].time;

  const lap: Lap = {
    id: lapCounter++,
    time: elapsedTime,
    lapTime: lapTime
  };

  laps.push(lap);
  saveLaps();
  renderLaps();
}

function renderLaps(): void {
  lapList.innerHTML = "";
  
  if (laps.length ===0) {
    const li = document.createElement("li");
    li.textContent = "ラップタイムなし";
    li.className = "empty";
    lapList.appendChild(li);
    return;
  }

  laps.forEach(lap => {
    const li = document.createElement("li");
    li.innerHTML = `
    <span class="lap-id">Lap ${lap.id}</span>
    <span class="lap-time">${formatTime(lap.lapTime)}</span>
    <span class="total-time">(合計: ${formatTime(lap.time)})</span>`;
    lapList.appendChild(li);
  });
}

function saveLaps(): void {
  localStorage.setItem("laps", JSON.stringify(laps));
}

function LoadLaps(): void {
  const saved = localStorage.getItem("laps");
  if (saved) {
    laps = JSON.parse(saved);
    if (laps.length > 0) {
      lapCounter = Math.max(...laps.map(l => l.id)) + 1;
    }
  }
  renderLaps();
}

stopBtn.addEventListener("click", stop);
startBtn.addEventListener("click", start);
resetBtn.addEventListener("click", reset);
lapBtn.addEventListener("click", recordLap);
stopwatchModeBtn.addEventListener("click", () => switchMode("stopwatch"));
timerModeBtn.addEventListener("click", () => switchMode("timer"));
setTimerBtn.addEventListener("click", setTimer);

updateButtons();
LoadLaps();
updateUI();