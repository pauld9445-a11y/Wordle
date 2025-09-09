function showHint(text) {

  const card = document.querySelector(".board-card");

  const hint = document.createElement("div");
  hint.className = "hint";
  hint.setAttribute("role", "status"); 
  hint.innerHTML = `${text}`;

  card.insertBefore(hint, card.firstChild);

  requestAnimationFrame(() => hint.classList.add("show"));

  hint.querySelector(".close")?.addEventListener("click", () => hint.remove());

}
// Add color classes according to statuses
function paintRow(statuses) {
  for (let c = 0; c < COLS; c++) {
    const cell = board.children[idx(currentRow, c)];
    cell.classList.add(statuses[c]); // one of: "correct" | "present" | "absent"
  }
}

// "Shake" animation for invalid words
function shakeRow(row) {
  const cells = getRowCells(row);
  cells.forEach(cell => cell.classList.add("shake"));
  const onEnd = () => cells.forEach(cell => cell.classList.remove("shake"));
  // listen for animation end on the first cell
  cells[0].addEventListener("animationend", onEnd, { once: true });
}
// ------------- BUTTONS ----------------
const helpBtn = document.getElementById("helpBtn");
helpBtn.addEventListener("click", () => {
  alert("haha");
});
const newGameBtn = document.getElementById("newGameBtn");
newGameBtn.addEventListener("click",()=>{
  location.reload();
})

