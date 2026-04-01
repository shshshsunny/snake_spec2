// main.js
const BOARD_SIZE = 30;
const INIT_SNAKE_LEN = 3;
const INIT_SPEED = 200;
const SPEED_STEP = 2;
const MIN_SPEED = 10;

const STATE = {
  Idle: 'Idle',
  Running: 'Running',
  Paused: 'Paused',
  GameOver: 'GameOver',
  Win: 'Win',
};

let board = [];
let snake = [];
let direction = { x: 1, y: 0 };
let nextDirection = { x: 1, y: 0 };
let food = null;
let score = 0;
let speed = INIT_SPEED;
let gameState = STATE.Idle;
let gameInterval = null;

const boardEl = document.getElementById('game-board');
const startBtn = document.getElementById('start-btn');
const pauseBtn = document.getElementById('pause-btn');
const scoreEl = document.getElementById('score');
const messageEl = document.getElementById('message');

function initBoard() {
  boardEl.innerHTML = '';
  board = [];
  for (let y = 0; y < BOARD_SIZE; y++) {
    for (let x = 0; x < BOARD_SIZE; x++) {
      const cell = document.createElement('div');
      cell.className = 'cell';
      // 加上邊界 class
      if (y === 0) cell.classList.add('border-top');
      if (y === BOARD_SIZE - 1) cell.classList.add('border-bottom');
      if (x === 0) cell.classList.add('border-left');
      if (x === BOARD_SIZE - 1) cell.classList.add('border-right');
      cell.dataset.x = x;
      cell.dataset.y = y;
      boardEl.appendChild(cell);
      board.push(cell);
    }
  }
}

function draw() {
  // 清除所有格子
  board.forEach(cell => {
    cell.classList.remove('snake', 'snake-head', 'food');
  });
  // 畫食物
  if (food) {
    getCell(food.x, food.y).classList.add('food');
  }
  // 畫蛇
  snake.forEach((seg, idx) => {
    const cell = getCell(seg.x, seg.y);
    if (idx === 0) cell.classList.add('snake-head');
    cell.classList.add('snake');
  });
}

function getCell(x, y) {
  return board[y * BOARD_SIZE + x];
}

function startGame() {
  resetGame();
  gameState = STATE.Running;
  messageEl.textContent = '';
  draw();
  gameInterval = setInterval(gameLoop, speed);
  pauseBtn.textContent = '暫停';
}

function resetGame() {
  snake = [];
  for (let i = INIT_SNAKE_LEN - 1; i >= 0; i--) {
    snake.push({ x: i, y: Math.floor(BOARD_SIZE / 2) });
  }
  direction = { x: 1, y: 0 };
  nextDirection = { x: 1, y: 0 };
  score = 0;
  speed = INIT_SPEED;
  food = null;
  gameState = STATE.Idle;
  clearInterval(gameInterval);
  scoreEl.textContent = '分數：0';
  spawnFood();
}

function gameLoop() {
  if (gameState !== STATE.Running) return;
  updateDirection();
  moveSnake();
  checkGameStatus();
  draw();
}

function updateDirection() {
  direction = { ...nextDirection };
}

function moveSnake() {
  let head = { ...snake[0] };
  head.x += direction.x;
  head.y += direction.y;
  // 撞牆就結束
  if (head.x < 0 || head.x >= BOARD_SIZE || head.y < 0 || head.y >= BOARD_SIZE) {
    endGame(false);
    return;
  }
  // 撞到自己
  if (snake.some(seg => seg.x === head.x && seg.y === head.y)) {
    endGame(false);
    return;
  }
  snake.unshift(head);
  // 吃到食物
  if (food && head.x === food.x && head.y === food.y) {
    score++;
    scoreEl.textContent = `分數：${score}`;
    speed = Math.max(MIN_SPEED, speed - SPEED_STEP);
    spawnFood();
    if (snake.length === BOARD_SIZE * BOARD_SIZE) {
      endGame(true);
      return;
    }
    restartInterval();
  } else {
    snake.pop();
  }
}

function spawnFood() {
  let empty = [];
  for (let y = 0; y < BOARD_SIZE; y++) {
    for (let x = 0; x < BOARD_SIZE; x++) {
      if (!snake.some(seg => seg.x === x && seg.y === y)) {
        empty.push({ x, y });
      }
    }
  }
  if (empty.length === 0) {
    food = null;
    return;
  }
  food = empty[Math.floor(Math.random() * empty.length)];
}

function checkGameStatus() {
  if (gameState === STATE.Running && snake.length === BOARD_SIZE * BOARD_SIZE) {
    endGame(true);
  }
}

function endGame(win) {
  clearInterval(gameInterval);
  gameState = win ? STATE.Win : STATE.GameOver;
  messageEl.textContent = win ? '恭喜過關！你贏了！' : '遊戲結束';
}

function restartInterval() {
  clearInterval(gameInterval);
  if (gameState === STATE.Running) {
    gameInterval = setInterval(gameLoop, speed);
  }
}

function togglePause() {
  if (gameState === STATE.Running) {
    clearInterval(gameInterval);
    gameState = STATE.Paused;
    pauseBtn.textContent = '繼續';
  } else if (gameState === STATE.Paused) {
    gameState = STATE.Running;
    pauseBtn.textContent = '暫停';
    gameInterval = setInterval(gameLoop, speed);
  }
}

function handleKey(e) {
  if (gameState !== STATE.Running) return;
  let { x, y } = direction;
  switch (e.key) {
    case 'ArrowUp':
      if (y === 1) break;
      nextDirection = { x: 0, y: -1 };
      break;
    case 'ArrowDown':
      if (y === -1) break;
      nextDirection = { x: 0, y: 1 };
      break;
    case 'ArrowLeft':
      if (x === 1) break;
      nextDirection = { x: -1, y: 0 };
      break;
    case 'ArrowRight':
      if (x === -1) break;
      nextDirection = { x: 1, y: 0 };
      break;
  }
}

startBtn.onclick = () => {
  startGame();
};
pauseBtn.onclick = () => {
  if (gameState === STATE.Running || gameState === STATE.Paused) {
    togglePause();
  }
};
document.addEventListener('keydown', handleKey);

// 初始化
initBoard();
draw();
