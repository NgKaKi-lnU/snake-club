export const GRID_SIZE = 20;
export const DIFFICULTIES = Object.freeze({ EASY: "easy", HARD: "hard" });
export const EASY_TICK_MS = 205;
export const HARD_BASE_TICK_MS = 160;
export const HARD_MIN_TICK_MS = 70;
export const HARD_SPEEDUP_PER_POINT_MS = 8;

export const DIRECTIONS = Object.freeze({
  up: Object.freeze({ x: 0, y: -1 }),
  right: Object.freeze({ x: 1, y: 0 }),
  down: Object.freeze({ x: 0, y: 1 }),
  left: Object.freeze({ x: -1, y: 0 }),
});

export function createGame(random = Math.random, difficulty = DIFFICULTIES.EASY) {
  const snake = [
    { x: 10, y: 10 },
    { x: 9, y: 10 },
    { x: 8, y: 10 },
  ];

  return {
    snake,
    direction: "right",
    nextDirection: "right",
    food: createFood(snake, random),
    score: 0,
    difficulty,
    status: "ready",
  };
}

export function tickDelay(score, difficulty) {
  if (difficulty === DIFFICULTIES.EASY) return EASY_TICK_MS;
  return Math.max(HARD_MIN_TICK_MS, HARD_BASE_TICK_MS - score * HARD_SPEEDUP_PER_POINT_MS);
}

export function createFood(snake, random = Math.random) {
  const occupied = new Set(snake.map(({ x, y }) => `${x},${y}`));
  const available = [];

  for (let y = 0; y < GRID_SIZE; y += 1) {
    for (let x = 0; x < GRID_SIZE; x += 1) {
      if (!occupied.has(`${x},${y}`)) available.push({ x, y });
    }
  }

  if (available.length === 0) return null;

  const index = Math.min(
    available.length - 1,
    Math.max(0, Math.floor(random() * available.length)),
  );
  return available[index];
}

export function startGame(game) {
  if (game.status !== "ready") return game;
  return { ...game, status: "running" };
}

export function restartGame(random = Math.random, difficulty = DIFFICULTIES.EASY) {
  return { ...createGame(random, difficulty), status: "running" };
}

export function turn(game, direction) {
  const next = DIRECTIONS[direction];
  if (game.status !== "running" || !next) return game;

  const current = DIRECTIONS[game.nextDirection];
  if (current.x + next.x === 0 && current.y + next.y === 0) return game;

  return { ...game, nextDirection: direction };
}

export function step(game, random = Math.random) {
  if (game.status !== "running") return game;

  const direction = game.nextDirection;
  const vector = DIRECTIONS[direction];
  const head = game.snake[0];
  const rawHead = { x: head.x + vector.x, y: head.y + vector.y };
  const wraps = game.difficulty === DIFFICULTIES.EASY;
  const nextHead = wraps
    ? {
        x: (rawHead.x + GRID_SIZE) % GRID_SIZE,
        y: (rawHead.y + GRID_SIZE) % GRID_SIZE,
      }
    : rawHead;
  const eating = game.food?.x === nextHead.x && game.food?.y === nextHead.y;
  const bodyToCheck = eating ? game.snake : game.snake.slice(0, -1);
  const hitWall =
    !wraps &&
    (nextHead.x < 0 ||
      nextHead.x >= GRID_SIZE ||
      nextHead.y < 0 ||
      nextHead.y >= GRID_SIZE);
  const hitSelf = bodyToCheck.some(
    (segment) => segment.x === nextHead.x && segment.y === nextHead.y,
  );

  if (hitWall || hitSelf) {
    return { ...game, direction, nextDirection: direction, status: "gameover" };
  }

  const snake = [nextHead, ...game.snake];
  if (!eating) snake.pop();
  const food = eating ? createFood(snake, random) : game.food;

  return {
    ...game,
    snake,
    direction,
    nextDirection: direction,
    food,
    score: game.score + (eating ? 1 : 0),
    status: food === null ? "won" : "running",
  };
}
