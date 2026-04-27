const ANIMALS = [
  { emoji: '🐶', name: 'Cachorro' },
  { emoji: '🐱', name: 'Gato' },
  { emoji: '🐸', name: 'Sapo' },
  { emoji: '🦁', name: 'Leão' },
  { emoji: '🐘', name: 'Elefante' },
  { emoji: '🦊', name: 'Raposa' },
  { emoji: '🐧', name: 'Pinguim' },
  { emoji: '🦋', name: 'Borboleta' },
];

let flipped = [];
let matched = 0;
let attempts = 0;
let locked = false;
let timerInterval = null;
let seconds = 0;

// ========================
// Fundo estrelas
// ========================
const starsBg = document.getElementById('starsBg');
['🌟', '✨', '⭐'].forEach((s) => {
  for (let j = 0; j < 6; j++) {
    const el = document.createElement('div');
    el.className = 'star';
    el.textContent = s;
    el.style.left = Math.random() * 100 + '%';
    el.style.top = Math.random() * 100 + '%';
    el.style.animationDelay = Math.random() * 3 + 's';
    el.style.fontSize = (0.8 + Math.random() * 1.2) + 'rem';
    starsBg.appendChild(el);
  }
});

// ========================
// Utilidades
// ========================
function shuffle(arr) {
  return [...arr].sort(() => Math.random() - 0.5);
}

function updateStats() {
  document.getElementById('attempts').textContent = attempts;
  document.getElementById('pairs').textContent = matched;
}

// ========================
// Iniciar jogo
// ========================
function startGame() {
  const grid = document.getElementById('grid');
  grid.innerHTML = '';
  flipped = [];
  matched = 0;
  attempts = 0;
  locked = false;
  seconds = 0;

  clearInterval(timerInterval);
  timerInterval = setInterval(() => {
    seconds++;
    document.getElementById('timer').textContent = seconds;
  }, 1000);

  updateStats();

  const pairs = shuffle([...ANIMALS, ...ANIMALS]);

  pairs.forEach((animal) => {
    const card = document.createElement('div');
    card.className = 'card';
    card.dataset.animal = animal.emoji;
    card.innerHTML = `
      <div class="card-inner">
        <div class="card-face card-back-face"></div>
        <div class="card-face card-front-face">
          <span>${animal.emoji}</span>
          <span class="animal-name">${animal.name}</span>
        </div>
      </div>`;
    card.addEventListener('click', () => flipCard(card));
    grid.appendChild(card);
  });
}

// ========================
// Lógica
// ========================
function flipCard(card) {
  if (locked || card.classList.contains('flipped') || card.classList.contains('matched')) return;
  card.classList.add('flipped');
  playSound(440, 0.08);
  flipped.push(card);
  if (flipped.length === 2) checkMatch();
}

function checkMatch() {
  locked = true;
  attempts++;
  updateStats();

  const [a, b] = flipped;

  if (a.dataset.animal === b.dataset.animal) {
    a.classList.add('matched');
    b.classList.add('matched');
    matched++;
    updateStats();
    playSound(660, 0.12, 'match');
    flipped = [];
    locked = false;

    if (matched === ANIMALS.length) {
      clearInterval(timerInterval);
      setTimeout(showWin, 600);
    }
  } else {
    playSound(220, 0.08);
    setTimeout(() => {
      a.classList.remove('flipped');
      b.classList.remove('flipped');
      flipped = [];
      locked = false;
    }, 900);
  }
}

// ========================
// Tela de vitória
// ========================
function showWin() {
  const stars = attempts <= 10 ? '⭐⭐⭐' : attempts <= 15 ? '⭐⭐' : '⭐';
  const msgs = {
    '⭐⭐⭐': 'Incrível! Você tem uma memória de elefante! 🐘',
    '⭐⭐': 'Muito bem! Você é ótimo nisso! 🦁',
    '⭐': 'Boa! Continue praticando! 🐸'
  };
  document.getElementById('winStars').textContent = stars;
  document.getElementById('winText').textContent = msgs[stars] + `\n\nTempo: ${seconds}s | Tentativas: ${attempts}`;
  document.getElementById('winScreen').classList.add('show');
  spawnConfetti();
  playSound(880, 0.15, 'win');
}

function closeWin() {
  document.getElementById('winScreen').classList.remove('show');
  startGame();
}

// ========================
// Confetti
// ========================
function spawnConfetti() {
  const colors = ['#FF6B6B', '#FFD700', '#5DBB63', '#87CEEB', '#FF8E53', '#c084fc'];
  for (let i = 0; i < 60; i++) {
    const c = document.createElement('div');
    c.className = 'confetti-piece';
    c.style.left = Math.random() * 100 + 'vw';
    c.style.top = '-20px';
    c.style.background = colors[Math.floor(Math.random() * colors.length)];
    c.style.animationDelay = Math.random() * 1.2 + 's';
    c.style.animationDuration = (1.5 + Math.random()) + 's';
    c.style.transform = `rotate(${Math.random() * 360}deg)`;
    document.body.appendChild(c);
    setTimeout(() => c.remove(), 3000);
  }
}

// ========================
// Sons (com API de som)
// ========================
let audioCtx = null;

function getAudioCtx() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  return audioCtx;
}

function playSound(freq, vol = 0.1, type = 'flip') {
  try {
    const ctx = getAudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    gain.gain.setValueAtTime(vol, ctx.currentTime);

    if (type === 'match') {
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      osc.frequency.setValueAtTime(freq * 1.5, ctx.currentTime + 0.1);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
      osc.start();
      osc.stop(ctx.currentTime + 0.4);

    } else if (type === 'win') {
      [523, 659, 784, 1047].forEach((f, i) => {
        const o2 = ctx.createOscillator();
        const g2 = ctx.createGain();
        o2.connect(g2);
        g2.connect(ctx.destination);
        o2.frequency.value = f;
        g2.gain.setValueAtTime(0.1, ctx.currentTime + i * 0.12);
        g2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.12 + 0.3);
        o2.start(ctx.currentTime + i * 0.12);
        o2.stop(ctx.currentTime + i * 0.12 + 0.3);
      });
      osc.start();
      osc.stop(ctx.currentTime);

    } else {
      osc.frequency.value = freq;
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
      osc.start();
      osc.stop(ctx.currentTime + 0.15);
    }
  } catch (e) {}
}

// ========================
// Iniciar jogo
// ========================
startGame();
