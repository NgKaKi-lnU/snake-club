import assert from "node:assert/strict";
import test from "node:test";
import { createGame, step, startGame, tickDelay, turn } from "./snake.mjs";

const randomAtStart = () => 0;

test("eating food grows the snake and adds one point", () => {
  const initial = createGame(randomAtStart);
  const game = {
    ...startGame(initial),
    food: { x: 11, y: 10 },
  };

  const next = step(game, randomAtStart);

  assert.equal(next.score, 1);
  assert.equal(next.snake.length, 4);
  assert.deepEqual(next.snake[0], { x: 11, y: 10 });
  assert.equal(next.status, "running");
});

test("hard mode ends the game when the snake hits a wall", () => {
  const game = {
    ...startGame(createGame(randomAtStart, "hard")),
    snake: [{ x: 19, y: 4 }, { x: 18, y: 4 }, { x: 17, y: 4 }],
    food: { x: 0, y: 0 },
  };

  const next = step(game);

  assert.equal(next.status, "gameover");
  assert.deepEqual(next.snake, game.snake);
});

test("easy mode wraps the snake through the opposite wall", () => {
  const game = {
    ...startGame(createGame(randomAtStart, "easy")),
    snake: [{ x: 19, y: 4 }, { x: 18, y: 4 }, { x: 17, y: 4 }],
    food: { x: 0, y: 0 },
  };

  const next = step(game);

  assert.equal(next.status, "running");
  assert.deepEqual(next.snake[0], { x: 0, y: 4 });
});

test("hitting the snake body ends the game", () => {
  const game = {
    ...startGame(createGame(randomAtStart)),
    snake: [{ x: 2, y: 2 }, { x: 2, y: 1 }, { x: 1, y: 1 }],
    direction: "up",
    nextDirection: "up",
    food: { x: 10, y: 10 },
  };

  assert.equal(step(game).status, "gameover");
});

test("a turn cannot reverse directly into the snake", () => {
  const game = startGame(createGame(randomAtStart));

  assert.equal(turn(game, "left"), game);
  assert.equal(turn(game, "up").nextDirection, "up");
});

test("moving into the tail cell is safe when the tail moves away", () => {
  const game = {
    ...startGame(createGame(randomAtStart)),
    snake: [{ x: 2, y: 2 }, { x: 2, y: 1 }, { x: 1, y: 1 }, { x: 1, y: 2 }],
    direction: "left",
    nextDirection: "left",
    food: { x: 10, y: 10 },
  };

  const next = step(game);

  assert.equal(next.status, "running");
  assert.deepEqual(next.snake[0], { x: 1, y: 2 });
  assert.equal(next.snake.length, game.snake.length);
});

test("hard mode speeds up with score while easy mode stays slower", () => {
  assert.equal(tickDelay(5, "hard"), 120);
  assert.ok(tickDelay(0, "easy") > tickDelay(0, "hard"));
  assert.equal(tickDelay(100, "hard"), 70);
});
