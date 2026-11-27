function squareName(i) {
  return String.fromCharCode(65 + i);
}

function vacuumActions(state) {
  const actions = [];
  if (state.location > 0) actions.push("LEFT");
  if (state.location < state.dirt.length - 1) actions.push("RIGHT");
  if (state.dirt[state.location] === 1) actions.push("SUCK");
  return actions;
}

function vacuumResult(state, action) {
  if (action === "LEFT") {
    return { location: state.location - 1, dirt: state.dirt };
  } else if (action === "RIGHT") {
    return { location: state.location + 1, dirt: state.dirt };
  } else {
    const newDirt = state.dirt.slice();
    newDirt[state.location] = 0;
    return { location: state.location, dirt: newDirt };
  }
}

function allClean(state) {
  return state.dirt.reduce((a, b) => a + b, 0) === 0;
}

function vacuumText(state) {
  return squareName(state.location) + ":" + state.dirt.map(d => (d === 1 ? "D" : "C")).join("");
}

function validateVacuum(costs) {
  for (const name of ["LEFT", "RIGHT", "SUCK"]) {
    if (!Number.isInteger(costs[name]) || costs[name] < 1) {
      return "Each cost must be a whole number (1 or bigger).";
    }
  }
  return null;
}

function solveVacuum(initial, costs) {
  const problem = Problem(initial, allClean, vacuumActions, vacuumResult,
                          (state, action) => costs[action], vacuumText);
  const log = [];
  const actions = ucs(problem, log);
  if (actions === null) return null;

  const steps = [];
  let totalCost = 0;
  let state = initial;
  actions.forEach((a, i) => {
    state = vacuumResult(state, a);
    totalCost += costs[a];
    steps.push({ step: i + 1, move: a, cost: costs[a], g: totalCost, board: state });
  });
  return { steps: steps, numSteps: actions.length, totalCost: totalCost, log: log };
}
