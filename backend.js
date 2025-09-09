const HISTORY_KEY = "wordle_history_v1";// JSON
const HISTORY_LIMIT = 20;

function loadHistory() {
  try { return JSON.parse(localStorage.getItem(HISTORY_KEY)); } // >>>>> ARRAY
  catch { return []; }
}

function saveHistory(items) {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(items)); // >>>>> STRING
}

function pushGuess(word) {
  const items = loadHistory();
  items.unshift({word});  
  if (items.length > HISTORY_LIMIT) items.pop();
  saveHistory(items);
  renderHistory();
}

function renderHistory() {
  let ul = document.getElementById('guessHistory');
  let items = loadHistory();
  ul.innerHTML = '';
  for (let i = 0; i < items.length; i++) {
    let li = document.createElement('li');
    li.textContent = items[i].word.toUpperCase();
    ul.appendChild(li);
  }
}

document.getElementById("clearHistory").addEventListener("click", () => {
  saveHistory([]);
  renderHistory();
});

document.addEventListener("DOMContentLoaded", renderHistory);
