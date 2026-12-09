# Pong-Beru

# Pong Game (HTML5 Canvas & JavaScript)

A two-player Pong game built from scratch using HTML5 Canvas, CSS, and Vanilla JavaScript.  
I built this project to learn and master core 2D game development mechanics—such as frame-based velocity, input state tracking, vector movement, and edge collision resolution—that I will later use for a game I want to create.

**Time Invested:** 6 days  
**Tech Stack:** HTML5 Canvas, CSS3, Vanilla JavaScript

---

## Features & Functionality

- **Smooth Two-Player Controls:** Independent, simultaneous movement for both players (`W`/`S` for Player 1, `ArrowUp`/`ArrowDown` for Player 2) powered by continuous frame-based velocity.
- **Paddle Boundary Clamping:** Paddles stay strictly within the upper and lower borders of the 500×500 game board.
- **Randomized Launch Angles:** On every game start and serve, the ball spawns at the center and launches toward either the left or right side at a random angle within a 90° cone ($-\frac{\pi}{4}$ to $+\frac{\pi}{4}$ relative to the x-axis) using trigonometry (`Math.cos` and `Math.sin`), ensuring a consistent travel speed across all angles while heading directly toward the players.
- **Full Paddle Edge & Corner Physics:** The ball accurately collides with and bounces off the **front face**, **top edge**, **bottom edge**, and **vertices (corners)** of both paddles.
- **Vibration-Free Collision Resolution:** On impact, the ball snaps flush onto the exact contact edge of the paddle and has its outward velocity explicitly forced using `Math.abs()`, eliminating jittering or getting stuck inside paddles.
- **Board Boundaries & Scoring:** The top and bottom borders act as solid reflective walls, while the left and right edges remain open to track scoring, update the live scoreboard, and serve a new ball.
- **Game Reset:** A dedicated Reset button restores scores, paddle positions, and ball state cleanly.

---

## How I Built It

### 1. Game Loop & Frame-Based Velocity
The game runs on a continuous loop (`nextTick`) that refreshes every `10ms` (~100 frames per second). On every frame, the loop follows a strict pipeline:
1. Clear the canvas (`clearBoard`).
2. Update paddle positions (`movePaddles`) and draw them (`drawPaddles`).
3. Update ball position (`moveBall`).
4. Detect and resolve all collisions (`checkCollision`).
5. Render the ball (`drawBall`) at its resolved, snapped position.

### 2. Multi-Key Input Handling
To allow both players to move smoothly at the same time, keyboard inputs are decoupled from movement logic. An empty object (`const keys = {}`) tracks the live pressed state (`true`/`false`) of every key via `keydown` and `keyup` event listeners. Each frame, `movePaddles()` reads this object to set vertical velocity (`v1`, `v2`) and clamps both paddles inside the board.

### 3. Vector-Based Ball Movement
When `createBall()` runs, it picks a random side (`-1` or `1`) and a random angle $\theta \in [-\frac{\pi}{4}, +\frac{\pi}{4}]$. The direction components are computed as:
- `ballXDirection = Math.cos(angle) * side`
- `ballYDirection = Math.sin(angle)`

Every frame, `moveBall()` advances the ball by `ballspeed * ballXDirection` and `ballspeed * ballYDirection`.

### 4. Minimum-Overlap Collision Detection & Snapping
Because objects move in discrete steps each frame, a moving ball briefly enters a paddle's rectangle in memory before being drawn. When an overlap is detected across all four sides of a paddle (left, right, top, and bottom):
1. The code calculates the horizontal overlap (`overlappingX`) and the vertical overlap from the nearest horizontal edge (`overlappingY`—top half or bottom half).
2. Whichever overlap value is smaller identifies the face that was struck (front face or top/bottom edge).
3. The ball is **snapped directly to that exact surface coordinate** and its outward velocity is **explicitly forced** (`Math.abs` / `-Math.abs`) before `drawBall()` renders the frame.

---

## Challenges I Faced & What I Learned

1. **Solving the Ball Vibration Bug at Paddle Edges:**  
   This was the hardest issue I faced. When the ball hit the top, bottom, or corner edges of a paddle—or when a moving paddle hit the ball—simply reversing the velocity caused the ball to remain inside the paddle on the next frame, flipping its direction back and forth and vibrating inside the paddle.  
   **Solution:** I realized I needed to combine **minimum-overlap detection** with **position snapping** (placing `ballX` or `ballY` flush against the paddle edge immediately) and **explicitly forcing the outward direction using `Math.abs()`** so that even a moving paddle cannot trap the ball.

2. **Conflicting Collision Checks:**  
   Initially, I had separate `if` blocks for front collisions and edge collisions. Because their conditions overlapped, both blocks executed on the same frame and negated `ballXDirection` twice, canceling the bounce. Merging all paddle faces into a single minimum-overlap block resolved this cleanly.

3. **Exact Equality (`==`) Failing in Continuous Movement:**  
   Because `Math.cos(angle)` and `Math.sin(angle)` produce decimal velocities, the ball moves in fractional steps and skips past exact pixel coordinates. Trying to detect paddle hits with `==` failed completely; switching to range inequalities (`<` / `>`) fixed it.

4. **Duplicate Game Loops Causing Speed Explosions:**  
   When a player scored, calling `gameStart()` spawned a brand-new `nextTick()` timer while the existing loop was still running, multiplying the game speed after every point. Calling only `createBall()` on scores and resets kept the game running on a single steady loop.

5. **Syntax Errors in JavaScript:**  
   - Writing chained comparisons like `paddle1.y < ballY < paddle1.y + paddle1.height` does not work in JavaScript; splitting them into two separate checks joined with `&&` fixed unintended bounces.
   - Declaring `let overlappingY` inside an `if/else` block made it inaccessible outside the `{ }` braces (`ReferenceError`). Declaring `let overlappingY;` above the `if/else` fixed it so the variable could be used afterward.

---

## Controls

| Action | Key |
| :--- | :--- |
| **Player 1 (Left Paddle)** | `W` (Up) / `S` (Down) |
| **Player 2 (Right Paddle)** | `Arrow Up` / `Arrow Down` |
| **Reset Game** | Click the **Reset** button |

---

## How to Run

1. Download or clone the project folder containing `index.html`, `style.css`, and `script.js`.
2. Open `index.html` in any modern web browser.

# Try It Out:
- https://bearshpath.github.io/Pong-Beru/

# Sample Video
![Pong Gameplay](./gameplay.gif)

