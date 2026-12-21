// hud.js — timer, lock chips, objective line, message, inventory bar, hints.
import {
  state, ITEMS, elapsedSeconds, formatClock, currentObjective, nextHint,
} from "./state.js";
import { sfx } from "./audio.js";

const els = {};
let onItemClicked = () => {};

export function initHud(callbacks) {
  for (const id of ["timer", "objective-text", "message", "inv-slots", "hint-btn"]) {
    els[id] = document.getElementById(id);
  }
  els.chips = {
    keypad: document.getElementById("chip-keypad"),
    padlock: document.getElementById("chip-padlock"),
    chain: document.getElementById("chip-chain"),
  };
  onItemClicked = callbacks.onItemClicked;
  els["hint-btn"].addEventListener("click", useHint);
  refreshHud();
}

export function say(message) {
  els.message.textContent = message;
}

export function refreshHud() {
  els["objective-text"].textContent = currentObjective();
  const labels = { keypad: "⌨ KEYPAD", padlock: "🔒 PADLOCK", chain: "⛓ CHAIN WHEEL" };
  for (const [lock, chip] of Object.entries(els.chips)) {
    chip.classList.toggle("open", state.locks[lock]);
    chip.textContent = state.locks[lock] ? labels[lock] + " ✓" : labels[lock];
  }
  renderInventory();
}

function renderInventory() {
  const slots = [];
  for (let i = 0; i < 4; i++) {
    const id = state.inventory[i];
    if (!id) {
      slots.push(`<div class="inv-slot" aria-hidden="true">·</div>`);
    } else {
      const item = ITEMS[id];
      const selected = state.selected === id ? " selected" : "";
      slots.push(
        `<div class="inv-slot filled${selected}" data-item="${id}" title="${item.blurb}">` +
        `${item.icon}<small>${item.name}</small></div>`,
      );
    }
  }
  els["inv-slots"].innerHTML = slots.join("");
  els["inv-slots"].querySelectorAll("[data-item]").forEach((slot) => {
    slot.addEventListener("click", () => onItemClicked(slot.dataset.item));
  });
}

// A hint only once the room has stalled: 40 quiet seconds since last progress.
export function hintReady() {
  if (!state.started || state.won) return false;
  return performance.now() - state.lastProgressAt > 40000;
}

function useHint() {
  if (!hintReady()) return;
  state.hintsUsed += 1;
  state.penaltySeconds += 30;
  state.lastProgressAt = performance.now();
  sfx.examine();
  say("Hint (+30s): " + nextHint());
  refreshHud();
}

export function tickHud() {
  els.timer.textContent = formatClock(elapsedSeconds());
  const ready = hintReady();
  els["hint-btn"].disabled = !ready;
  if (!state.started) els["hint-btn"].textContent = "Hint";
  else if (ready) els["hint-btn"].textContent = "Hint (+30s)";
  else {
    const wait = Math.ceil((40000 - (performance.now() - state.lastProgressAt)) / 1000);
    els["hint-btn"].textContent = `Hint in ${wait}s`;
  }
}
