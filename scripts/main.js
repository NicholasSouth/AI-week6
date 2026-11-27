const puzzleInitialDefault = [1, 2, 3, 4, 0, 6, 7, 5, 8];
const puzzleGoalDefault    = [1, 2, 3, 4, 5, 6, 7, 8, 0];

let currentGame = "puzzle";

function setMessage(text) {
  const boxes = document.querySelectorAll(".error");
  for (let i = 0; i < boxes.length; i++) {
    boxes[i].textContent = text;
  }
}

function showGame(game) {
  currentGame = game;
  document.getElementById("puzzlePanel").style.display = game === "puzzle" ? "block" : "none";
  document.getElementById("vacuumPanel").style.display = game === "vacuum" ? "block" : "none";
  document.getElementById("tabPuzzle").classList.toggle("active", game === "puzzle");
  document.getElementById("tabVacuum").classList.toggle("active", game === "vacuum");
  document.getElementById("result").style.display = "none";
  setMessage("");
}

function makeInputs(id, values) {
  const grid = document.getElementById(id);
  for (let i = 0; i < 9; i++) {
    const input = document.createElement("input");
    input.type = "number";
    input.min = 0;
    input.value = values[i];
    grid.appendChild(input);
  }
}

function readNumber(text) {
  const t = text.trim();
  return t === "" ? NaN : Number(t);
}

function readBoard(id) {
  const inputs = document.querySelectorAll("#" + id + " input");
  const board = [];
  for (let r = 0; r < 3; r++) {
    const row = [];
    for (let c = 0; c < 3; c++) {
      row.push(readNumber(inputs[r * 3 + c].value));
    }
    board.push(row);
  }
  return board;
}

function buildVacuumInputs() {
  const size = Number(document.getElementById("sizeSelect").value);
  const box = document.getElementById("vacuumBoard");
  box.innerHTML = "";
  for (let i = 0; i < size; i++) {
    const div = document.createElement("div");
    div.className = "square-input";

    const name = document.createElement("div");
    name.className = "square-name";
    name.textContent = squareName(i);

    const select = document.createElement("select");
    select.innerHTML = '<option value="0">clean</option><option value="1" selected>dirty</option>';

    const label = document.createElement("label");
    const radio = document.createElement("input");
    radio.type = "radio";
    radio.name = "robot";
    if (i === 0) radio.checked = true;
    label.appendChild(radio);
    label.appendChild(document.createTextNode(" robot"));

    div.appendChild(name);
    div.appendChild(select);
    div.appendChild(label);
    box.appendChild(div);
  }
}

function readVacuum() {
  const selects = document.querySelectorAll("#vacuumBoard select");
  const radios = document.querySelectorAll("#vacuumBoard input");
  const dirt = [];
  let location = 0;
  for (let i = 0; i < selects.length; i++) {
    dirt.push(Number(selects[i].value));
    if (radios[i].checked) location = i;
  }
  const costs = {
    LEFT: readNumber(document.getElementById("costLEFT").value),
    RIGHT: readNumber(document.getElementById("costRIGHT").value),
    SUCK: readNumber(document.getElementById("costSUCK").value)
  };
  return { initial: { location: location, dirt: dirt }, costs: costs };
}

function drawBoard(board, movedTo) {
  const grid = document.createElement("div");
  grid.className = "grid";
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const cell = document.createElement("div");
      cell.className = "cell";
      cell.textContent = board[r][c];
      if (board[r][c] === 0) cell.classList.add("blank");
      if (movedTo && movedTo[0] === r && movedTo[1] === c) cell.classList.add("moved");
      grid.appendChild(cell);
    }
  }
  return grid;
}

function drawVacuumState(state) {
  const row = document.createElement("div");
  row.className = "squares";
  for (let i = 0; i < state.dirt.length; i++) {
    const square = document.createElement("div");
    square.className = "vsquare";
    if (state.dirt[i] === 1) square.classList.add("dirty");
    if (state.location === i) square.classList.add("robot");
    let html = "<b>" + squareName(i) + "</b><span>" + (state.dirt[i] === 1 ? "dirty" : "clean") + "</span>";
    if (state.location === i) html += "<span>robot</span>";
    square.innerHTML = html;
    row.appendChild(square);
  }
  return row;
}

function addStep(container, picture, html) {
  const div = document.createElement("div");
  div.className = "step";
  div.appendChild(picture);
  const caption = document.createElement("div");
  caption.className = "caption";
  caption.innerHTML = html;
  div.appendChild(caption);
  container.appendChild(div);
}

function showSummary(data) {
  document.getElementById("summary").innerHTML =
    "<b>Number of steps:</b> " + data.numSteps +
    " &nbsp;&nbsp; <b>Total cost:</b> " + data.totalCost;
}

function renderTrace(log) {
  const box = document.getElementById("traceBox");
  if (log === null) {
    box.innerHTML = "";
    box.style.display = "none";
    return;
  }
  let html = "<details><summary>Show the UCS trace (round by round)</summary>";
  html += '<div class="hint">Notation: the letter before ":" is the square the robot is on, ' +
          "then one letter per square (D = dirty, C = clean). The number in brackets is g.</div>";
  html += '<div class="table-scroll"><table><tr><th>Round</th><th>Node taken out (g)</th>' +
          "<th>Children</th><th>Frontier afterwards (g)</th></tr>";
  for (let i = 0; i < log.length; i++) {
    const round = log[i];
    const left = "<td>" + (i + 1) + "</td><td>" + round.popped + " (" + round.g + ")</td>";
    if (round.goal) {
      html += '<tr class="goal-row">' + left + '<td colspan="2">This is the goal, so stop.</td></tr>';
    } else {
      html += "<tr>" + left + "<td>" + round.children.join("<br>") + "</td><td>" + round.frontier + "</td></tr>";
    }
  }
  html += "</table></div></details>";
  box.innerHTML = html;
  box.style.display = "block";
}

function onSolve() {
  document.getElementById("result").style.display = "none";
  if (currentGame === "puzzle") {
    solvePuzzlePage();
  } else {
    solveVacuumPage();
  }
}

function solvePuzzlePage() {
  const initial = readBoard("initial");
  const goal = readBoard("goal");
  const error = validatePuzzle(initial, goal);
  if (error) {
    setMessage(error);
    return;
  }
  setMessage("Solving...");
  setTimeout(function () {
    const data = solvePuzzle(initial, goal);
    if (data === null) {
      setMessage("No solution found.");
      return;
    }
    setMessage("");
    showSummary(data);
    renderTrace(null);
    const steps = document.getElementById("steps");
    steps.innerHTML = "";
    addStep(steps, drawBoard(initial, null), "Start");
    for (const s of data.steps) {
      addStep(steps, drawBoard(s.board, s.movedTo),
        "Step " + s.step + ": tile " + s.tile + "<br>cost " + s.cost + " | g = " + s.g);
    }
    document.getElementById("result").style.display = "block";
  }, 20);
}

function solveVacuumPage() {
  const input = readVacuum();
  const error = validateVacuum(input.costs);
  if (error) {
    setMessage(error);
    return;
  }
  const data = solveVacuum(input.initial, input.costs);
  if (data === null) {
    setMessage("No solution found.");
    return;
  }
  setMessage("");
  showSummary(data);
  renderTrace(data.log);
  const steps = document.getElementById("steps");
  steps.innerHTML = "";
  addStep(steps, drawVacuumState(input.initial), "Start");
  for (const s of data.steps) {
    addStep(steps, drawVacuumState(s.board),
      "Step " + s.step + ": " + s.move + "<br>cost " + s.cost + " | g = " + s.g);
  }
  document.getElementById("result").style.display = "block";
}

makeInputs("initial", puzzleInitialDefault);
makeInputs("goal", puzzleGoalDefault);
buildVacuumInputs();
