import {
  DIRECTIONS,
  GRID_SIZE,
  createGame,
  restartGame,
  startGame,
  step,
  turn,
} from "./snake.mjs";

const board = document.querySelector("#game-board");
const overlay = document.querySelector("#board-overlay");
const status = document.querySelector("#game-status");
const statusLabel = document.querySelector("#status-label");
const scoreDisplay = document.querySelector("#score");
const lengthDisplay = document.querySelector("#length");
const startButton = document.querySelector("#start-button");
const restartButton = document.querySelector("#restart-button");
const overlayTitle = document.querySelector("#overlay-title");
const overlayCopy = document.querySelector("#overlay-copy");
const cells = [];

for (let index = 0; index < GRID_SIZE * GRID_SIZE; index += 1) {
  const cell = document.createElement("div");
  cell.className = "cell";
  cell.setAttribute("aria-hidden", "true");
  board.append(cell);
  cells.push(cell);
}

let game = createGame();
let timer = null;
const TICK_MS = 135;

function render() {
  for (const cell of cells) cell.className = "cell";

  for (const { x, y } of game.snake) {
    cells[y * GRID_SIZE + x].classList.add("snake");
  }

  const { x: headX, y: headY } = game.snake[0];
  cells[headY * GRID_SIZE + headX].classList.add(
    "snake-head",
    `dir-${game.direction}`,
  );

  if (game.food) {
    cells[game.food.y * GRID_SIZE + game.food.x].classList.add("food");
  }

  scoreDisplay.textContent = String(game.score).padStart(2, "0");
  lengthDisplay.innerHTML = `${String(game.snake.length).padStart(2, "0")} <span>units</span>`;
  status.dataset.state = game.status;
  statusLabel.textContent =
    game.status === "running"
      ? "Playing"
      : game.status === "gameover"
        ? "Game over"
        : game.status === "won"
          ? "Board cleared"
          : "Ready";
  startButton.disabled = game.status !== "ready";
  overlay.classList.toggle("is-hidden", game.status === "running");

  if (game.status === "ready") {
    overlayTitle.textContent = "Ready when you are";
    overlayCopy.textContent = "Press start and use your arrow keys";
    board.setAttribute("aria-label", "Snake game board. Press Start to play.");
  } else if (game.status === "gameover") {
    overlayTitle.textContent = "That's a wrap!";
    overlayCopy.textContent = `You scored ${game.score}. Fancy another round?`;
    board.setAttribute("aria-label", `Game over. Final score: ${game.score}.`);
  } else if (game.status === "won") {
    overlayTitle.textContent = "Board cleared!";
    overlayCopy.textContent = "You filled every spot. Incredible.";
    board.setAttribute("aria-label", `Board cleared. Final score: ${game.score}.`);
  } else {
    board.setAttribute(
      "aria-label",
      `Snake game in progress. Score: ${game.score}. Length: ${game.snake.length}.`,
    );
  }
}

function stopTimer() {
  if (timer !== null) {
    window.clearInterval(timer);
    timer = null;
  }
}

function tick() {
  game = step(game);
  render();
  if (game.status !== "running") stopTimer();
}

function begin() {
  game = startGame(game);
  if (game.status === "running" && timer === null) {
    timer = window.setInterval(tick, TICK_MS);
  }
  render();
}

function restart() {
  stopTimer();
  game = restartGame();
  timer = window.setInterval(tick, TICK_MS);
  render();
}

function handleDirection(direction) {
  game = turn(game, direction);
  render();
}

startButton.addEventListener("click", begin);
restartButton.addEventListener("click", restart);

window.addEventListener("keydown", (event) => {
  const direction = {
    ArrowUp: "up",
    ArrowRight: "right",
    ArrowDown: "down",
    ArrowLeft: "left",
  }[event.key];

  if (direction && game.status === "running") {
    event.preventDefault();
    handleDirection(direction);
  }
});

document.querySelectorAll("[data-direction]").forEach((button) => {
  button.addEventListener("click", () => {
    handleDirection(button.dataset.direction);
  });
});

render();
