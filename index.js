const SIZE = 16;
const gridEl = document.getElementById('grid');
const nameModal = document.getElementById('nameModal');
const nameForm = document.getElementById('nameForm');
const usernameInput = document.getElementById('usernameInput');
const usernameDisplay = document.getElementById('usernameDisplay');
const levelDisplay = document.getElementById('levelDisplay');
const overlay = document.getElementById('overlay');
const resultTitle = document.getElementById('resultTitle');
const resultSubtitle = document.getElementById('resultSubtitle');
const againBtn = document.getElementById('againBtn');
const continueBtn = document.getElementById('continueBtn');
const resetBtn = document.getElementById('resetBtn');
const toast = document.getElementById('toast');

const bgMusic = document.getElementById('bgMusic');
const winSound = document.getElementById('winSound');
const loseSound = document.getElementById('loseSound');
const clickSound = document.getElementById('clickSound');

let username = '';
let level = 1;
let cells = [];
let pathSet = new Set();
let startCell = null;
let goalCell = null;
let playing = false;
let startedFromStartCell = false;

function idFor(r, c) {
  return `r${r}c${c}`;
}

function cellAt(r, c) {
  return document.getElementById(idFor(r, c));
}

function sleep(ms) {
  return new Promise(res => setTimeout(res, ms));
}

function showToast(text) {
  toast.textContent = text;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2000);
}

function playSound(sound, volume = 1.0) {
  try {
    sound.currentTime = 0;
    sound.volume = volume;
    sound.play().catch(e => console.log("Audio play failed:", e));
  } catch (e) {
    console.log("Sound error:", e);
  }
}

function buildGrid() {
  gridEl.innerHTML = '';
  gridEl.style.setProperty('--size', SIZE);
  cells = [];
  
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      const d = document.createElement('div');
      d.className = 'cell trap';
      d.id = idFor(r, c);
      d.dataset.r = r;
      d.dataset.c = c;
      gridEl.appendChild(d);
      cells.push(d);
    }
  }
}

function clearClasses() {
  cells.forEach(d => {
    d.classList.remove('road', 'start', 'goal', 'shake', 'path-reveal');
    if (!d.classList.contains('trap')) d.classList.add('trap');
  });
}

function rand(n) {
  return Math.floor(Math.random() * n);
}

function generatePathForLevel(lv) {
  pathSet.clear();
  clearClasses();
  
  const startRow = rand(SIZE);
  const endRow = rand(SIZE);
  let r = startRow, c = 0;
  pathSet.add(idFor(r, c));
  
  while (c < SIZE - 1) {
    // Harder with levels: biasRight decreases → more vertical moves
    const biasRight = Math.max(0.25, 0.7 - lv * 0.03);
    
    if (Math.random() < biasRight) {
      c = Math.min(SIZE - 1, c + 1);
    } else {
      const upDown = Math.random() < 0.5 ? -1 : 1;
      const tryR = r + upDown;
      if (tryR >= 0 && tryR < SIZE) {
        r = tryR;
      }
    }
    pathSet.add(idFor(r, c));
  }
  
  const sId = Array.from(pathSet).find(id => id.endsWith('c0'));
  const gId = Array.from(pathSet).find(id => id.endsWith(`c${SIZE - 1}`));
  
  startCell = document.getElementById(sId);
  goalCell = document.getElementById(gId);
  
  startCell.classList.add('start');
  startCell.classList.remove('trap');
}

function revealRoad() {
  goalCell.classList.add('goal');
  goalCell.classList.remove('trap');
  
  let delay = 0;
  pathSet.forEach(id => {
    const d = document.getElementById(id);
    if (d !== startCell && d !== goalCell) {
      setTimeout(() => {
        d.classList.add('road', 'path-reveal');
        d.classList.remove('trap');
      }, delay);
      delay += 20;
    }
  });
}

function resetState() {
  playing = false;
  startedFromStartCell = false;
}

function setHandlers() {
  gridEl.onmouseleave = () => {
    if (playing) lose('You left the maze.');
  };
  
  cells.forEach(d => {
    d.onmouseenter = (e) => {
      const cell = e.currentTarget;
      
      if (!playing && !startedFromStartCell && cell !== startCell) {
        cell.style.background = 'var(--accent-red)';
        cell.style.boxShadow = '0 0 15px var(--accent-red)';
        return;
      }
      
      if (!playing) return;
      
      const id = cell.id;
      if (id === goalCell.id) {
        win();
        return;
      }
      if (!pathSet.has(id)) {
        lose('Touched a trap square.');
      }
    };
    
    d.onmouseleave = (e) => {
      const cell = e.currentTarget;
      
      if (!playing && !startedFromStartCell && cell !== startCell) {
        cell.style.background = '';
        cell.style.boxShadow = '';
      }
    };
    
    d.onmousedown = (e) => {
      if (e.button !== 0) return;
      playSound(clickSound, 0.5);
      if (e.currentTarget === startCell && !playing) {
        startedFromStartCell = true;
        revealRoad();
        playing = true;
      }
    };
  });
}

function win() {
  playing = false;
  playSound(winSound);
  resultTitle.textContent = 'Level Cleared!';
  resultSubtitle.textContent = `Great job, ${username}!`;
  overlay.classList.remove('hidden');
  continueBtn.style.display = 'inline-flex';
  againBtn.style.display = 'none';
}

function lose(reason) {
  playing = false;
  playSound(loseSound);
  gridEl.classList.add('shake');
  
  cells.forEach(cell => {
    if (cell.classList.contains('road')) {
      cell.classList.remove('road');
      cell.classList.add('trap');
    }
  });
  
  setTimeout(() => {
    gridEl.classList.remove('shake');
    resultTitle.textContent = 'Game Over';
    resultSubtitle.textContent = reason + ' Back to Level 1.';
    overlay.classList.remove('hidden');
    continueBtn.style.display = 'none';
    againBtn.style.display = 'inline-flex';
  }, 500);
}

function startLevel() {
  resetState();
  buildGrid();
  generatePathForLevel(level);
  setHandlers();
  levelDisplay.textContent = String(level);
}

function loadUser() {
  nameModal.classList.add('show');
}

let audioStarted = false;

function startAudio() {
  if (!audioStarted) {
    playSound(bgMusic, 0.5);
    audioStarted = true;
  }
}
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              
document.addEventListener('click', startAudio);
document.addEventListener('keydown', startAudio);
document.addEventListener('touchstart', startAudio);

window.addEventListener('load', () => {
  if (document.hasFocus()) {
    startAudio();
  }
});

nameForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = usernameInput.value.trim();
  if (!name) return;
  username = name;
  localStorage.setItem('trapmaze_name', username);
  localStorage.setItem('trapmaze_level', '1');
  usernameDisplay.textContent = username;
  level = 1;
  levelDisplay.textContent = '1';
  nameModal.classList.remove('show');
  startLevel();
});

againBtn.addEventListener('click', () => {
  overlay.classList.add('hidden');
  level = 1;
  localStorage.setItem('trapmaze_level', String(level));
  startLevel();
});

continueBtn.addEventListener('click', () => {
  overlay.classList.add('hidden');
  level += 1;
  localStorage.setItem('trapmaze_level', String(level));
  startLevel();
});

resetBtn.addEventListener('click', () => {
  playSound(clickSound, 0.5);
  level = 1;
  localStorage.setItem('trapmaze_level', String(level));
  showToast('Progress reset.');
  startLevel();
});

window.addEventListener('contextmenu', e => e.preventDefault(), { passive: false });

window.addEventListener('keydown', e => {
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
});

localStorage.clear();
loadUser();
