// Flower color dots
const DOT_COLORS = {
  Purple: "#8e6bbf",
  Lavender: "#b9a7e0",
  Blue: "cornflowerblue",
  Pink: "#e79ab8",
  Red: "#d9534f",
  Orange: "#f0913a",
  Yellow: "#f2c94c",
  Cream: "#f3e9c6",
  White: "#fff",
  Green: "#7fa36b",
  Brown: "#8b5e3c",
  Black: "#222",
};

// Water from least to most, sun from most to least
const WATER_ORDER = ["Extremely Low", "Very Low", "Low", "Moderate", "High"];
const SUN_ORDER = ["Full Sun", "Partial Shade", "Deep Shade"];

// Plant type names for gardeners
const TYPE_NAMES = {
  "Perennial herb": "Perennial",
  "Annual herb": "Annual",
  Geophyte: "Bulb",
};

// "Full Sun" to "Full sun"
function sentenceCase(text) {
  return text.charAt(0) + text.slice(1).toLowerCase();
}

// Split "Pink, White" into a list
function toList(text) {
  return text ? text.split(", ") : [];
}

// Split and sort by an order list
function inOrder(text, order) {
  return toList(text).sort((a, b) => order.indexOf(a) - order.indexOf(b));
}

// Water tag like "Very low to low water"
function waterTag(plant) {
  const levels = inOrder(plant.waterNeeds, WATER_ORDER);
  if (levels.length === 0) return "";
  const least = sentenceCase(levels[0]);
  const most = levels[levels.length - 1].toLowerCase();
  const range = levels.length > 1 ? `${least} to ${most}` : least;
  return `<li class="plantTag rounded-pill px-2 py-1">${range} water</li>`;
}

// Type and size like "Shrub · 2-3 ft tall, 3 ft wide"
function plantFacts(plant) {
  const types = toList(plant.plantType)
    .map((type) => TYPE_NAMES[type] || type)
    .join(", ");
  const size = [];
  if (plant.heightRange) size.push(`${plant.heightRange} tall`);
  if (plant.widthRange) size.push(`${plant.widthRange} wide`);
  return [types, size.join(", ")].filter(Boolean).join(" · ");
}

// One plant card
function plantCard(plant) {
  const dots = toList(plant.flowerColors)
    .map(
      (color) => `
        <li class="d-flex align-items-center gap-2">
          <span class="colorDot" style="background-color: ${DOT_COLORS[color]}"></span>
          ${color}
        </li>`,
    )
    .join("");

  // Ferns have no flowers, other blanks are missing data
  let flowers = "";
  if (dots) flowers = `<li class="fw-semibold">Flowers</li>${dots}`;
  else if (plant.plantType !== "Fern") flowers = "<li>Flower color not listed</li>";

  const sunTags = inOrder(plant.sunNeeds, SUN_ORDER)
    .map(
      (sun) =>
        `<li class="plantTag rounded-pill px-2 py-1">${sentenceCase(sun)}</li>`,
    )
    .join("");

  return `
    <div class="col-sm-6 col-xl-4">
      <article class="card plantCard h-100 rounded-4">
        <div class="card-body p-4 d-flex flex-column">
          <h3 class="h5 mb-0">${plant.commonName}</h3>
          <p class="fst-italic small mb-2">${plant.botanicalName}</p>
          <p class="small mb-3">${plantFacts(plant)}</p>
          <ul class="list-unstyled d-flex flex-wrap column-gap-3 small mb-3">
            ${flowers}
          </ul>
          <ul class="list-unstyled d-flex flex-wrap gap-2 small mb-0 mt-auto">
            ${waterTag(plant)}${sunTags}
          </ul>
        </div>
      </article>
    </div>`;
}

// Small, medium or large by height
function plantSize(plant) {
  const height = plant.maxHeightInches;
  if (!height) return "";
  if (height <= 24) return "small";
  if (height <= 72) return "medium";
  return "large";
}

// Does the plant match the search and every filter?
function matches(plant) {
  const search = document.querySelector("#search").value.trim().toLowerCase();
  const names = `${plant.commonName} ${plant.botanicalName}`.toLowerCase();
  if (!names.includes(search)) return false;

  const size = document.querySelector("#size").value;
  if (size && plantSize(plant) !== size) return false;

  for (const select of document.querySelectorAll("select[data-field]")) {
    const values = toList(plant[select.dataset.field]);
    if (select.value && !values.includes(select.value)) return false;
  }
  return true;
}

// Show the matching plants
function showPlants() {
  const found = PLANTS.filter(matches);
  document.querySelector("#plantList").innerHTML = found.map(plantCard).join("");
  document.querySelector("#plantCount").textContent =
    found.length === 1 ? "1 plant" : `${found.length} plants`;
}

const filters = document.querySelector("#filters");
filters.addEventListener("input", showPlants);

// Wait for the form to clear before showing plants
document.querySelector("#filterForm").addEventListener("reset", () => {
  setTimeout(showPlants);
});

showPlants();
