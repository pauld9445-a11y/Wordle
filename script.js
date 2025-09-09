const board = document.getElementById("board"); // <div id="board"></div> in HTML
const ROWS = 6;   // number of attempts
const COLS = 5;   // word length

// === Game state ===
let currentRow = 0;        // which row we are currently typing in
let currentGuess = [];     // current player input (array of letters)
let secretWords = [];      // list of allowed words (UPPERCASE)
let secret = "";           // the secret word (UPPERCASE)
let gameOver = false;      // flag to block input after win/lose
let hintShown = false;
let startTs = null;
// === Start: generate the empty board and load the word list/secret ===
initBoard();
loadSecret();

// ---------- FUNCTIONS ----------

// Create a grid ROWS x COLS
function initBoard() {
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const cell = document.createElement("div");
      cell.classList.add("cell");
      board.appendChild(cell);
    }
  }
}

// Load the word list and pick a secret
async function loadSecret() {
  try {
    const resp = await fetch("https://dev.mykal.de/ht41/paul");
    const text = await resp.text();
    secretWords = text
      .split("\n")
      .map(w => w.toUpperCase());
    // Random secret (for now fixed)
    secret = secretWords[Math.floor(Math.random() * secretWords.length)];
    console.log("secret:", secret);
  } catch (error) {
    console.error("Error message", error);
  }
}

// Utility: index of a cell by (row, col)
function idx(row, col) {
  return row * COLS + col;
}

// Utility: get all DOM cells of a row as array
function getRowCells(row) {
  const start = row * COLS;
  return Array.from(board.children).slice(start, start + COLS);
}

// Put a character in a specific cell (row, col)
function setCell(row, col, char) {
  const cell = board.children[idx(row, col)];
  cell.textContent = char; 
}

// Redraw the current row from currentGuess
function renderCurrentRow() {
  for (let c = 0; c < COLS; c++) {
    setCell(currentRow, c, currentGuess[c]);
  }
}

//---------- WIEDERHOLTE BUCHSTABEN!!!!!!-------------
function evaluateGuess(guess, secret) {
  // result array: default all to "absent"
  let result = Array(COLS).fill("absent"); 
  
  // used array: marks which letters in the secret are already matched/consumed
  let used = Array(COLS).fill(false);      

  // Step 1: check exact matches (correct position)
  for (let i = 0; i < COLS; i++) {
    if (guess[i] === secret[i]) {
      result[i] = "correct"; 
      used[i] = true; // mark this secret letter as used
    }
  }

  // Step 2: check letters that exist in secret but in a different position
  for (let i = 0; i < COLS; i++) {
    if (result[i] === "correct") continue; 
    // skip already marked correct letters

    // search through the secret word for a free matching letter
    for (let j = 0; j < COLS; j++) {
      if (!used[j] && guess[i] === secret[j]) {
        result[i] = "present"; 
        used[j] = true; // mark this secret letter as used
        break; // stop after finding the first available match
      }
    }
  }
  return result; // final array of statuses
}

// ---------- KEYBOARD HANDLER ----------
document.addEventListener("keydown", (event) => {
  if(event.repeat) return;
  if (gameOver) return;
  const key = event.key;
  const upper = key.toUpperCase();

  // Letter input A-Z
  if (upper.length === 1 && upper >= "A" && upper <= "Z") {
    if(startTs===null){
      startTs = Date.now();
    }
    if (currentGuess.length < COLS) {
      currentGuess.push(upper);
      renderCurrentRow();
    }
    return;
  }

  // Backspace — remove last letter
  if (key === "Backspace") {
    if (currentGuess.length > 0) {
      currentGuess.pop();
      renderCurrentRow();
    }
    return;
  }
  // Enter — check the guess
if (key === "Enter") {
  if (currentGuess.length !== COLS) return;

  const guessWord = currentGuess.join("");

  // only accept words from dictionary
  if (!secretWords.includes(guessWord)) {
    shakeRow(currentRow);
    return;
  }

  const statuses = evaluateGuess(guessWord, secret);
  paintRow(statuses);

  pushGuess(guessWord);

  if (statuses.every(s => s === "correct")) {
    showWin();
    return;
  }
  if (currentRow === 3 && !hintShown) {
    const randIndex = Math.floor(Math.random() * COLS);
    const hintLetter = secret[randIndex];
    showHint(`Hinweis: Der Buchstabe "<strong>${hintLetter}</strong>" kommt im Wort vor.`);
    hintShown = true;
  }

  currentRow++;
  currentGuess = [];

  if (currentRow < ROWS) {
    renderCurrentRow();
  } else {
    showLose();
  }
}
}); 
// ----------FEEDBACK---------------
function showWin() {
  const win = document.createElement("div");
  win.classList.add("win");
  win.textContent = "DU HAST GEWONNEN";

  let secs = 0;
  if (startTs !== 0) {               // ← фикс
    const diff = Date.now() - startTs;
    secs = Math.floor(diff / 1000);  // целые секунды
  }

  const timeEl = document.createElement("div");
  timeEl.textContent = "Du hast dafür " + secs + " s gebraucht";
  win.appendChild(timeEl);

  const btn = document.createElement("button");
  btn.type = "button";
  btn.textContent = "Neue Runde";

  btn.addEventListener("click", () => location.reload());
  btn.addEventListener("keydown", (e) => {
    if (e.key === "Enter") location.reload();
  });

  win.appendChild(btn);
  board.appendChild(win);
  setTimeout(() => btn.focus(), 150);

  gameOver = true;
}

// Show lose banner and end game
function showLose() {
  const lose = document.createElement("div");
  lose.classList.add("win", "lose"); // could use a different class
  lose.textContent = "VERLOREN — Wort:" + secret;
  const btn = document.createElement("button");
  btn.addEventListener("click", () => location.reload());
  btn.addEventListener("keydown", (e) => {
    if (e.key === "Enter") location.reload();
  });

  btn.textContent ="Neue Runde";
  btn.addEventListener("click" , ()=>{
    location.reload();
  })
  lose.appendChild(btn);
  board.appendChild(lose);
   setTimeout(() => btn.focus(), 150);
  gameOver = true;
}

