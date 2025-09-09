// theme.js
const root = document.documentElement;
const themeBtn = document.getElementById("themeToggle");

(function initTheme(){
  const saved = localStorage.getItem("theme");
  if (saved === "dark" || saved === "light") {
    root.setAttribute("data-theme", saved);
  } else {
    root.setAttribute("data-theme", "light");
  }
  updateThemeIcon();
})();

function toggleTheme(){
  const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
  root.setAttribute("data-theme", next);
  localStorage.setItem("theme", next);
  updateThemeIcon();
}

function updateThemeIcon(){
  const isDark = root.getAttribute("data-theme") === "dark";
  if (themeBtn) themeBtn.textContent = isDark ? "☀️" : "🌙";
}

themeBtn?.addEventListener("click", toggleTheme);
