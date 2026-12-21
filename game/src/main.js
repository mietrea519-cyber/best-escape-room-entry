// main.js — boot, pointer handling, the render loop, and the win screen.
import { state, resetState, ITEMS, elapsedSeconds, formatClock, markProgress } from "./state.js";
import { drawRoom } from "./room-art.js";
import { hotspotAt, initHotspots } from "./hotspots.js";
import { initCloseups, closePanel } from "./closeups.js";
import { initHud, say, refreshHud, tickHud } from "./hud.js";
import { sfx, setSoundEnabled } from "./audio.js";

const canvas = document.getElementById("room");
const ctx = canvas.getContext("2d");
const hoverLabel = document.getElementById("hover-label");
let hovered = null;
let soundOn = true;

function onLockOpened() {
  refreshHud();
}

function onWin() {
  state.won = true;
  state.finalSeconds = (performance.now() - state.startAt) / 1000;
  sfx.doorOpen();
  const total = elapsedSeconds();
  const rank = total <= 240 ? "Harbour Ghost" : total <= 420 ? "Night Clerk's Nemesis" : "Soggy but Free";
  const coin = state.coinTaken ? "You even pocketed the tide coin." : "The tide coin stays with the fern.";
  const win = document.getElementById("win-screen");
  win.innerHTML = `
    <div class="panel dark" style="width:620px">
      <p style="letter-spacing:3px;color:#9fc4bd">KEYPAD ✓ · PADLOCK ✓ · CHAIN ✓</p>
      <h2 style="font-size:40px;color:#ffd76a">🌅 YOU ESCAPED</h2>
      <p>The customs door swings wide on harbour dawn. Behind you, the tide
         takes the ledger, the rug and the fern's pot — but not you. ${coin}</p>
      <div class="win-stats">
        <div><b>${formatClock(total)}</b>escape time</div>
        <div><b>${state.hintsUsed}</b>hints used</div>
        <div><b>${rank}</b>your rank</div>
      </div>
      <p class="fine">Moon over wave over key, and the hour the tide turned: 07:42.</p>
      <button id="again-btn" class="close-btn">Play again</button>
    </div>`;
  win.hidden = false;
  document.getElementById("again-btn").addEventListener("click", restart);
  say("Out. Dawn, gulls, and dry land under your shoes.");
  refreshHud();
}

function restart() {
  resetState();
  document.getElementById("win-screen").hidden = true;
  closePanel();
  beginRun();
  say("The water is already over your shoes. Again.");
}

function beginRun() {
  state.started = true;
  state.startAt = performance.now();
  markProgress();
  refreshHud();
}

function onItemClicked(id) {
  if (state.selected === id) {
    state.selected = null;
    say(ITEMS[id].blurb);
  } else {
    state.selected = id;
    sfx.click();
    say(`${ITEMS[id].icon} ${ITEMS[id].name} in hand. Now click where to use it.`);
  }
  refreshHud();
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (canvas.width / rect.width),
    y: (event.clientY - rect.top) * (canvas.height / rect.height),
  };
}

canvas.addEventListener("pointermove", (event) => {
  const point = canvasPoint(event);
  hovered = state.started && !state.won ? hotspotAt(point.x, point.y) : null;
  canvas.style.cursor = hovered ? "pointer" : "default";
  if (hovered) {
    hoverLabel.hidden = false;
    hoverLabel.textContent = hovered.label();
    hoverLabel.style.left = Math.min(point.x + 14, 1040) + "px";
    hoverLabel.style.top = Math.max(point.y - 34, 4) + "px";
  } else {
    hoverLabel.hidden = true;
  }
});

canvas.addEventListener("pointerleave", () => {
  hovered = null;
  hoverLabel.hidden = true;
});

canvas.addEventListener("click", (event) => {
  if (!state.started || state.won) return;
  const point = canvasPoint(event);
  const spot = hotspotAt(point.x, point.y);
  if (spot) spot.act();
  else {
    sfx.splash();
    say("Nothing there but wallpaper and rising water. The labelled things matter.");
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closePanel();
  if (event.key.toLowerCase() === "l" && state.started) {
    state.lampOn = !state.lampOn;
    say(state.lampOn ? "Lamp on. The room remembers its colours." : "Lamp off. The porthole moon takes over. (L toggles)");
  }
});

document.getElementById("start-btn").addEventListener("click", () => {
  document.getElementById("intro").hidden = true;
  sfx.unlock();
  beginRun();
  say("Locked in. Three locks on the door — and a room full of answers in plain sight.");
});

document.getElementById("sound-btn").addEventListener("click", (event) => {
  soundOn = !soundOn;
  setSoundEnabled(soundOn);
  event.target.textContent = soundOn ? "Sound: on" : "Sound: off";
  if (soundOn) sfx.click();
});

initCloseups(document.getElementById("closeup"), { say, refresh: refreshHud, onLockOpened });
initHotspots({ say, refresh: refreshHud, onWin });
initHud({ onItemClicked });

function frame(t) {
  drawRoom(ctx, t, hovered ? hovered.box : null);
  tickHud();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
