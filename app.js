const $ = (selector) => document.querySelector(selector);

const tabs = document.querySelectorAll(".tab");
const panels = {
  coin: $("#coin-panel"),
  dice: $("#dice-panel"),
  number: $("#number-panel"),
  picker: $("#picker-panel")
};

const coinObject = $("#coin-object");
const coinShadow = $("#coin-shadow");
const coinResult = $("#coin-result");
const coinDuration = $("#coin-duration");
const coinDurationLabel = $("#coin-duration-label");

const diceCube = $("#dice-cube");
const diceFace = $("#dice-face");
const diceResult = $("#dice-result");
const diceTotal = $("#dice-total");
const diceDuration = $("#dice-duration");
const diceDurationLabel = $("#dice-duration-label");

const numberDuration = $("#number-duration");
const numberDurationLabel = $("#number-duration-label");
const numberStatus = $("#number-status");

const pickerDuration = $("#picker-duration");
const pickerDurationLabel = $("#picker-duration-label");
const pickerStatus = $("#picker-status");

const historyList = $("#history");
let history = JSON.parse(localStorage.getItem("randomizer-history") || "[]");

const dotLayouts = {
  1: ["center"],
  2: ["top-left", "bottom-right"],
  3: ["top-left", "center", "bottom-right"],
  4: ["top-left", "top-right", "bottom-left", "bottom-right"],
  5: ["top-left", "top-right", "center", "bottom-left", "bottom-right"],
  6: ["top-left", "top-right", "middle-left", "middle-right", "bottom-left", "bottom-right"]
};

function randomInt(min, max) {
  const low = Math.ceil(min);
  const high = Math.floor(max);
  return Math.floor(Math.random() * (high - low + 1)) + low;
}

function getDuration(input) {
  return Math.max(0.5, Math.min(5, Number(input.value) || 1));
}

function updateDurationLabels() {
  coinDurationLabel.textContent = getDuration(coinDuration).toFixed(1);
  diceDurationLabel.textContent = getDuration(diceDuration).toFixed(1);
  numberDurationLabel.textContent = getDuration(numberDuration).toFixed(1);
  pickerDurationLabel.textContent = getDuration(pickerDuration).toFixed(1);
}

function setDiceFace(value) {
  diceFace.innerHTML = "";

  if (value <= 6) {
    dotLayouts[value].forEach((position) => {
      const dot = document.createElement("span");
      dot.className = `dot ${position}`;
      diceFace.appendChild(dot);
    });
    diceFace.dataset.value = value;
    return;
  }

  const number = document.createElement("strong");
  number.textContent = value;
  number.style.cssText = `
    display: grid;
    place-items: center;
    width: 100%;
    height: 100%;
    color: #111827;
    font-size: clamp(2.4rem, 16vw, 5rem);
    font-weight: 1000;
  `;
  diceFace.appendChild(number);
  diceFace.dataset.value = value;
}

function saveHistory(type, value) {
  const entry = `${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} • ${type}: ${value}`;
  history.unshift(entry);
  history = history.slice(0, 12);
  localStorage.setItem("randomizer-history", JSON.stringify(history));
  renderHistory();
}

function renderHistory() {
  historyList.innerHTML = "";
  if (!history.length) {
    const li = document.createElement("li");
    li.className = "empty-history";
    li.textContent = "Your results will appear here.";
    historyList.appendChild(li);
    return;
  }

  history.forEach((item) => {
    const li = document.createElement("li");
    li.textContent = item;
    historyList.appendChild(li);
  });
}

function pop(element) {
  element.classList.remove("pop");
  void element.offsetWidth;
  element.classList.add("pop");
}

tabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    tabs.forEach((item) => item.classList.remove("active"));
    tab.classList.add("active");

    Object.values(panels).forEach((panel) => panel.classList.remove("active"));
    panels[tab.dataset.tab].classList.add("active");
  });
});

coinDuration.addEventListener("input", updateDurationLabels);
diceDuration.addEventListener("input", updateDurationLabels);
numberDuration.addEventListener("input", updateDurationLabels);
pickerDuration.addEventListener("input", updateDurationLabels);

$("#flip-coin").addEventListener("click", () => {
  const button = $("#flip-coin");
  const duration = getDuration(coinDuration);
  const result = Math.random() < 0.5 ? "Heads" : "Tails";
  const finalRotation = result === "Heads" ? "0deg" : "180deg";

  button.disabled = true;
  coinResult.textContent = "Tossing...";
  coinObject.style.setProperty("--coin-duration", `${duration}s`);
  coinObject.style.setProperty("--coin-final-rotation", finalRotation);
  coinShadow.style.setProperty("--coin-duration", `${duration}s`);

  coinObject.classList.remove("flipping");
  coinShadow.classList.remove("flipping");
  void coinObject.offsetWidth;

  coinObject.classList.add("flipping");
  coinShadow.classList.add("flipping");

  setTimeout(() => {
    coinObject.classList.remove("flipping");
    coinShadow.classList.remove("flipping");
    coinObject.style.transform = `rotateY(${finalRotation})`;
    coinResult.textContent = result;
    pop(coinResult);
    saveHistory("Coin", result);
    button.disabled = false;
  }, duration * 1000);
});

$("#roll-dice").addEventListener("click", () => {
  const button = $("#roll-dice");
  const count = Math.min(Math.max(parseInt($("#dice-count").value || "1", 10), 1), 10);
  const sides = parseInt($("#dice-sides").value, 10);
  const duration = getDuration(diceDuration);

  $("#dice-count").value = count;
  button.disabled = true;
  diceResult.textContent = "Rolling...";
  diceTotal.textContent = "";
  diceCube.style.setProperty("--dice-duration", `${duration}s`);

  diceCube.classList.remove("rolling");
  void diceCube.offsetWidth;
  diceCube.classList.add("rolling");

  const preview = setInterval(() => {
    setDiceFace(randomInt(1, sides));
  }, 90);

  setTimeout(() => {
    clearInterval(preview);

    const rolls = Array.from({ length: count }, () => randomInt(1, sides));
    const total = rolls.reduce((sum, roll) => sum + roll, 0);
    const display = rolls.join(" + ");
    const mainFace = rolls[0];

    setDiceFace(mainFace);
    diceCube.classList.remove("rolling");

    diceResult.textContent = count === 1 ? `Result: ${display}` : `Results: ${display}`;
    diceTotal.textContent = count > 1 ? `Total: ${total}` : "";
    pop(diceResult);
    saveHistory(`Dice d${sides}`, count > 1 ? `${display} = ${total}` : display);
    button.disabled = false;
  }, duration * 1000);
});

$("#pick-number").addEventListener("click", () => {
  const button = $("#pick-number");
  const error = $("#number-error");
  const card = $("#number-result");
  const duration = getDuration(numberDuration);
  error.textContent = "";

  let min = Number($("#min-number").value);
  let max = Number($("#max-number").value);

  if (!Number.isFinite(min) || !Number.isFinite(max)) {
    error.textContent = "Please enter valid numbers.";
    return;
  }

  if (min > max) {
    [min, max] = [max, min];
    $("#min-number").value = min;
    $("#max-number").value = max;
  }

  button.disabled = true;
  numberStatus.textContent = "Deciding...";
  card.classList.remove("pop", "final");
  card.classList.add("deciding");

  const preview = setInterval(() => {
    card.textContent = randomInt(min, max);
  }, 55);

  setTimeout(() => {
    clearInterval(preview);
    const result = randomInt(min, max);
    card.classList.remove("deciding");
    card.classList.add("final");
    card.textContent = result;
    numberStatus.textContent = "Final result";
    pop(card);
    saveHistory("Number", result);
    button.disabled = false;
  }, duration * 1000);
});

$("#pick-item").addEventListener("click", () => {
  const button = $("#pick-item");
  const error = $("#picker-error");
  const card = $("#picker-result");
  const duration = getDuration(pickerDuration);
  error.textContent = "";

  const items = $("#picker-items").value
    .split(/\r?\n/)
    .map((item) => item.trim())
    .filter(Boolean);

  if (!items.length) {
    error.textContent = "Add at least one item first.";
    return;
  }

  button.disabled = true;
  pickerStatus.textContent = "Shuffling...";
  card.classList.remove("pop", "final");
  card.classList.add("deciding");

  const preview = setInterval(() => {
    card.textContent = items[randomInt(0, items.length - 1)];
  }, 75);

  setTimeout(() => {
    clearInterval(preview);
    const result = items[randomInt(0, items.length - 1)];
    card.classList.remove("deciding");
    card.classList.add("final");
    card.textContent = result;
    pickerStatus.textContent = "Final choice";
    pop(card);
    saveHistory("Picker", result);
    button.disabled = false;
  }, duration * 1000);
});

$("#clear-history").addEventListener("click", () => {
  history = [];
  localStorage.removeItem("randomizer-history");
  renderHistory();
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js").catch(() => {});
  });
}

updateDurationLabels();
setDiceFace(1);
renderHistory();
