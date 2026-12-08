# Snake Club

A responsive Snake game built with native HTML, CSS, and JavaScript modules. Use the arrow keys on desktop or the on-screen direction buttons on small screens. Eating fruit grows the snake and increases the score; hitting a wall or the snake's body ends the round.

Choose Easy for slower play and wraparound walls, or Hard for a faster pace that increases with your score and game over at the walls.

## Run locally

Serve this folder over HTTP, for example:

```sh
python -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000).

## Tests

The game logic tests use Node's built-in test runner and need no dependencies:

```sh
node --test snake.test.mjs
```