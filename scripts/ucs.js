let orderCounter = 0;

function PriorityQueue() {
  const pq = [];
  return pq;
}

function lessThan(a, b) {
  if (a.cost !== b.cost) return a.cost < b.cost;
  return a.order < b.order;
}

function swap(list, i, j) {
  const temp = list[i];
  list[i] = list[j];
  list[j] = temp;
}

function enqueue(pq, node) {
  orderCounter++;
  pq.push({ cost: node.pathCost, order: orderCounter, node: node });
  let i = pq.length - 1;
  while (i > 0) {
    const parent = Math.floor((i - 1) / 2);
    if (lessThan(pq[i], pq[parent])) {
      swap(pq, i, parent);
      i = parent;
    } else {
      break;
    }
  }
}

function dequeue(pq) {
  if (isEmpty(pq)) {
    return null;
  }
  const top = pq[0];
  const last = pq.pop();
  if (pq.length > 0) {
    pq[0] = last;
    let i = 0;
    while (true) {
      let smallest = i;
      const left = 2 * i + 1;
      const right = 2 * i + 2;
      if (left < pq.length && lessThan(pq[left], pq[smallest])) smallest = left;
      if (right < pq.length && lessThan(pq[right], pq[smallest])) smallest = right;
      if (smallest === i) break;
      swap(pq, i, smallest);
      i = smallest;
    }
  }
  return top.node;
}

function isEmpty(pq) {
  return pq.length === 0;
}

function Node(state, parent = null, action = null, pathCost = 0) {
  return { state: state, parent: parent, action: action, pathCost: pathCost };
}

function Problem(initialState, goalCondition, actions, result, stepCost, describe = null) {
  return {
    initialState: initialState,
    goalCondition: goalCondition,
    actions: actions,
    result: result,
    stepCost: stepCost,
    describe: describe
  };
}

function stateKey(state) {
  return JSON.stringify(state);
}

function isGoal(problem, state) {
  if (problem.goalCondition(state)) {
    return true;
  } else {
    return false;
  }
}

function childNode(problem, parent, action) {
  const newState = problem.result(parent.state, action);
  const cost = parent.pathCost + problem.stepCost(parent.state, action);
  return Node(newState, parent, action, cost);
}

function solution(node) {
  const actions = [];
  while (node.parent !== null) {
    actions.push(node.action);
    node = node.parent;
  }
  actions.reverse();
  return actions;
}

function ucs(problem, log = null) {
  const start = Node(problem.initialState);
  const frontier = PriorityQueue();
  enqueue(frontier, start);
  const bestCost = new Map();
  bestCost.set(stateKey(start.state), 0);
  const explored = new Set();
  while (!isEmpty(frontier)) {
    const node = dequeue(frontier);
    const key = stateKey(node.state);
    if (explored.has(key)) {
      continue;
    }
    const round = log ? { popped: problem.describe(node.state), g: node.pathCost, goal: false, children: [], frontier: "" } : null;
    if (isGoal(problem, node.state)) {
      if (round) {
        round.goal = true;
        log.push(round);
      }
      return solution(node);
    }
    explored.add(key);
    for (const action of problem.actions(node.state)) {
      const child = childNode(problem, node, action);
      const childKey = stateKey(child.state);
      let note;
      if (explored.has(childKey)) {
        note = "already explored: ignore";
      } else if (!bestCost.has(childKey)) {
        bestCost.set(childKey, child.pathCost);
        enqueue(frontier, child);
        note = "new: add to the Frontier";
      } else if (child.pathCost < bestCost.get(childKey)) {
        bestCost.set(childKey, child.pathCost);
        enqueue(frontier, child);
        note = "cheaper than the one in the Frontier: replace it";
      } else {
        note = "already in the Frontier, not cheaper: ignore";
      }
      if (round) {
        round.children.push(action + " \u2192 " + problem.describe(child.state) +
                            " (g = " + child.pathCost + "): " + note);
      }
    }
    if (round) {
      round.frontier = describeFrontier(problem, frontier, explored, bestCost);
      log.push(round);
    }
  }
  return null;
}

function describeFrontier(problem, frontier, explored, bestCost) {
  const valid = frontier.filter(function (e) {
    const key = stateKey(e.node.state);
    return !explored.has(key) && e.cost === bestCost.get(key);
  });
  valid.sort(function (a, b) {
    return lessThan(a, b) ? -1 : 1;
  });
  if (valid.length === 0) return "(empty)";
  return valid.map(e => problem.describe(e.node.state) + "(" + e.cost + ")").join(", ");
}
