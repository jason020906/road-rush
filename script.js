const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const scoreEl = document.getElementById("score");
const bestEl = document.getElementById("best");
const speedEl = document.getElementById("speed");
const startBtn = document.getElementById("startBtn");
const restartBtn = document.getElementById("restartBtn");

let keys = {};
let running = false;
let gameOver = false;
let score = 0;
let best = Number(localStorage.getItem("roadRushBest") || 0);
let speed = 4;
let frame = 0;
let obstacles = [];
let coins = [];

const car = {
  x: canvas.width / 2 - 22,
  y: canvas.height - 95,
  w: 44,
  h: 70,
  moveSpeed: 6
};

bestEl.textContent = best;

function resetGame() {
  running = false;
  gameOver = false;
  score = 0;
  speed = 4;
  frame = 0;
  obstacles = [];
  coins = [];
  car.x = canvas.width / 2 - car.w / 2;
  updateHud();
  drawStart();
}

function startGame() {
  if (running) return;
  running = true;
  gameOver = false;
  requestAnimationFrame(loop);
}

function loop() {
  if (!running) return;
  update();
  draw();

  if (!gameOver) {
    requestAnimationFrame(loop);
  }
}

function update() {
  frame++;
  score += 1;
  speed = 4 + Math.floor(score / 600) * 0.6;

  if (keys.ArrowLeft || keys.a) car.x -= car.moveSpeed;
  if (keys.ArrowRight || keys.d) car.x += car.moveSpeed;
  car.x = Math.max(55, Math.min(canvas.width - 55 - car.w, car.x));

  if (frame % 55 === 0) spawnObstacle();
  if (frame % 130 === 0) spawnCoin();

  obstacles.forEach(o => o.y += speed);
  coins.forEach(c => c.y += speed);

  obstacles = obstacles.filter(o => o.y < canvas.height + 80);
  coins = coins.filter(c => c.y < canvas.height + 50);

  for (const obstacle of obstacles) {
    if (collide(car, obstacle)) {
      endGame();
      return;
    }
  }

  for (const coin of coins) {
    if (!coin.taken && collide(car, coin)) {
      coin.taken = true;
      score += 150;
    }
  }

  coins = coins.filter(c => !c.taken);
  updateHud();
}

function spawnObstacle() {
  const laneX = [82, 188, 294];
  const x = laneX[Math.floor(Math.random() * laneX.length)];
  obstacles.push({ x, y: -80, w: 52, h: 70 });
}

function spawnCoin() {
  const laneX = [96, 202, 308];
  const x = laneX[Math.floor(Math.random() * laneX.length)];
  coins.push({ x, y: -40, w: 26, h: 26, taken: false });
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawRoad();
  drawCar();
  drawObstacles();
  drawCoins();

  if (gameOver) {
    ctx.fillStyle = "rgba(0,0,0,0.68)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "white";
    ctx.font = "bold 42px Arial";
    ctx.textAlign = "center";
    ctx.fillText("Game Over", canvas.width / 2, canvas.height / 2 - 10);
    ctx.font = "18px Arial";
    ctx.fillText("Clique sur Recommencer", canvas.width / 2, canvas.height / 2 + 28);
  }
}

function drawRoad() {
  ctx.fillStyle = "#111827";
  ctx.fillRect(45, 0, canvas.width - 90, canvas.height);

  ctx.fillStyle = "#e5e7eb";
  ctx.fillRect(45, 0, 6, canvas.height);
  ctx.fillRect(canvas.width - 51, 0, 6, canvas.height);

  ctx.strokeStyle = "#facc15";
  ctx.lineWidth = 6;
  ctx.setLineDash([28, 24]);
  ctx.beginPath();
  ctx.moveTo(canvas.width / 2, -40 + (frame * speed) % 52);
  ctx.lineTo(canvas.width / 2, canvas.height);
  ctx.stroke();
  ctx.setLineDash([]);
}

function drawCar() {
  ctx.fillStyle = "#38bdf8";
  roundRect(car.x, car.y, car.w, car.h, 12);
  ctx.fillStyle = "#0f172a";
  roundRect(car.x + 8, car.y + 10, car.w - 16, 22, 8);
  ctx.fillStyle = "#bae6fd";
  ctx.fillRect(car.x + 8, car.y + 52, 8, 10);
  ctx.fillRect(car.x + car.w - 16, car.y + 52, 8, 10);
}

function drawObstacles() {
  ctx.fillStyle = "#ef4444";
  obstacles.forEach(o => {
    roundRect(o.x, o.y, o.w, o.h, 10);
    ctx.fillStyle = "#fecaca";
    ctx.fillRect(o.x + 10, o.y + 12, o.w - 20, 12);
    ctx.fillStyle = "#ef4444";
  });
}

function drawCoins() {
  coins.forEach(c => {
    ctx.beginPath();
    ctx.fillStyle = "#facc15";
    ctx.arc(c.x + c.w / 2, c.y + c.h / 2, c.w / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#854d0e";
    ctx.font = "bold 18px Arial";
    ctx.textAlign = "center";
    ctx.fillText("$", c.x + c.w / 2, c.y + c.h / 2 + 6);
  });
}

function drawStart() {
  drawRoad();
  drawCar();
  ctx.fillStyle = "white";
  ctx.font = "bold 30px Arial";
  ctx.textAlign = "center";
  ctx.fillText("Road Rush", canvas.width / 2, 140);
  ctx.font = "17px Arial";
  ctx.fillText("Clique sur Démarrer", canvas.width / 2, 172);
}

function endGame() {
  gameOver = true;
  running = false;
  if (score > best) {
    best = score;
    localStorage.setItem("roadRushBest", best);
  }
  updateHud();
  draw();
}

function updateHud() {
  scoreEl.textContent = Math.floor(score);
  bestEl.textContent = Math.floor(best);
  speedEl.textContent = speed.toFixed(1);
}

function collide(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function roundRect(x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

document.addEventListener("keydown", e => keys[e.key] = true);
document.addEventListener("keyup", e => keys[e.key] = false);

canvas.addEventListener("touchstart", e => {
  const touchX = e.touches[0].clientX;
  const rect = canvas.getBoundingClientRect();
  keys.ArrowLeft = touchX < rect.left + rect.width / 2;
  keys.ArrowRight = !keys.ArrowLeft;
});

canvas.addEventListener("touchend", () => {
  keys.ArrowLeft = false;
  keys.ArrowRight = false;
});

startBtn.addEventListener("click", startGame);
restartBtn.addEventListener("click", () => {
  resetGame();
  startGame();
});

resetGame();
