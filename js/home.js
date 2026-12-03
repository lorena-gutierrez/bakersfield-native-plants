// Play and pause the butterflies
const meadow = document.querySelector(".footerGrass");
const toggle = document.querySelector(".butterflyToggle");

toggle.addEventListener("click", () => {
  const paused = meadow.classList.toggle("paused");
  toggle.textContent = paused ? "▶︎" : "❚❚";
  toggle.setAttribute("aria-label", paused ? "Play butterflies" : "Pause butterflies");
});
