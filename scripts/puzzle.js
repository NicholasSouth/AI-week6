function findBlank(state) {
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      if (state[row][col] === 0) {
        return [row, col];
      }
    }
  }
}

function puzzleActions(state) {
  const [row, col] = findBlank(state);
  const actions = [];
  if (row > 0) actions.push("UP");
  if (row < 2) actions.push("DOWN");
  if (col > 0) actions.push("LEFT");
  if (col < 2) actions.push("RIGHT");
  return actions;
}

function puzzleResult(state, action) {
  const [row, col] = findBlank(state);
  let newRow = row;
  let newCol = col;
  if (action === "UP") newRow = row - 1;
  else if (action === "DOWN") newRow = row + 1;
  else if (action === "LEFT") newCol = col - 1;
  else if (action === "RIGHT") newCol = col + 1;

  const grid = state.map(r => r.slice());
  grid[row][col] = grid[newRow][newCol];
  grid[newRow][newCol] = 0;
  return grid;
}

function puzzleStepCost(state, action) {
  const [row, col] = findBlank(state);
  const newState = puzzleResult(state, action);
  return newState[row][col];
}

function puzzleIsSolvable(initial, goal) {
  const goalTiles = goal.flat().filter(x => x !== 0);
  const rank = {};
  goalTiles.forEach((v, i) => { rank[v] = i; });
  const seq = initial.flat().filter(x => x !== 0).map(x => rank[x]);
  let inversions = 0;
  for (let i = 0; i < seq.length; i++) {
    for (let j = i + 1; j < seq.length; j++) {
      if (seq[i] > seq[j]) inversions++;
    }
  }
  return inversions % 2 === 0;
}

function validatePuzzle(initial, goal) {
  for (const board of [initial, goal]) {
    for (const x of board.flat()) {
      if (!Number.isInteger(x) || x < 0) return "Every cell needs a whole number (0 or bigger).";
    }
    if (new Set(board.flat()).size !== 9) return "Numbers on a board must all be different.";
    if (board.flat().filter(x => x === 0).length !== 1) return "Each board must contain exactly one 0 (the blank).";
  }
  const a = initial.flat().slice().sort((x, y) => x - y).join(",");
  const b = goal.flat().slice().sort((x, y) => x - y).join(",");
  if (a !== b) return "Both boards must use the same numbers.";
  if (!puzzleIsSolvable(initial, goal)) return "No solution: this goal cannot be reached from this start.";
  return null;
}

function solvePuzzle(initial, goal) {
  const goalKey = stateKey(goal);
  const problem = Problem(initial, state => stateKey(state) === goalKey,
                          puzzleActions, puzzleResult, puzzleStepCost);
  const actions = ucs(problem);
  if (actions === null) return null;

  const steps = [];
  let totalCost = 0;
  let state = initial;
  actions.forEach((a, i) => {
    const [row, col] = findBlank(state);
    const cost = puzzleStepCost(state, a);
    state = puzzleResult(state, a);
    totalCost += cost;
    steps.push({ step: i + 1, move: a, tile: state[row][col], cost: cost, g: totalCost,
                 movedTo: [row, col], board: state });
  });
  return { steps: steps, numSteps: actions.length, totalCost: totalCost };
}
