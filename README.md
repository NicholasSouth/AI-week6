# UCS Solver: 8-Puzzle and Vacuum Cleaner

A small website that solves two games with Uniform-Cost Search (UCS).
It runs in the browser, so no installation is needed.

## How to run

Download the whole directory into your end device and open `index.html` in a web browser.

Or play it directly through this link: https://nicholassouth.github.io/AI-week6/

## How to use

Pick a game with the two tabs at the top, set up the start, and click **Solve**.

### 8-Puzzle

1. Type the numbers of the **initial board** and the **goal board** (3x3 each).
2. Use `0` for the blank cell. Every number on a board must be different.
3. Click **Solve**.

### Vacuum cleaner

1. Choose the number of squares (A, B, C ...).
2. Set each square to clean or dirty, and choose the square the robot starts on.
3. Set the cost of each action (default: LEFT = 1, RIGHT = 1, SUCK = 2).
4. Click **Solve**.

The page shows:

- the number of steps
- the total cost
- the state after each step, with `g` (the total cost so far)
- for the 8-puzzle, the tile that moved is highlighted
- for the vacuum cleaner, a **UCS trace** you can open to see every round
  of the search in a table (useful for checking a hand calculation)

## Rules

### 8-Puzzle

- A move slides one tile into the blank cell.
- The cost of a move is the **number written on the tile** that moves.
- Total cost = the sum of the costs of all moves.
- Both boards must use the same numbers.
- If the goal cannot be reached from the start, the page shows a message.

### Vacuum cleaner

- The robot can move `LEFT`, `RIGHT` or `SUCK` (clean the square it is on).
- Each action has its own cost, set on the page.
- The goal is that **every square is clean**, wherever the robot ends up.

## Files

| File | Purpose |
|---|---|
| `index.html` | The page |
| `styles/main.css` | The look (dark pink theme, colors are CSS variables) |
| `scripts/ucs.js` | The UCS algorithm (shared by both games) |
| `scripts/puzzle.js` | The 8-puzzle: actions, result, cost, checks |
| `scripts/vacuum.js` | The vacuum world: actions, result, goal, checks |
| `scripts/main.js` | The page: inputs, buttons and drawing |

## How UCS works here

The code in `scripts/ucs.js` follows the steps:

1. Create the initial node with cost g = 0.
2. Create the **Frontier**, a priority queue ordered by g, and put the initial node in it.
3. Create **Explored**, an empty set.
4. While the Frontier is not empty:
5. Take the node with the **lowest g** out of the Frontier.
6. If it is the goal, return the path.
7. Add its state to Explored.
8. For every action, make a child with `g(child) = g(node) + cost(node, child)`:
   - if the state is in neither Explored nor the Frontier, add it to the Frontier;
   - if it is already in the Frontier with a higher g, replace that node.
9. If the Frontier becomes empty, there is no solution.

The same `ucs` function solves both games. Each game only describes its own
states, actions, results, costs and goal.

Main functions: `PriorityQueue`, `enqueue`, `dequeue`, `isEmpty`, `Node`,
`Problem`, `isGoal`, `childNode`, `solution`, `ucs`.
