// closeups.js — the panels you lean into: chart, ledger, safe dials, keypad.
import { state, SAFE_FACES, SAFE_ICONS, SAFE_ORDER, KEYPAD_CODE, markProgress } from "./state.js";
import { sfx } from "./audio.js";

let panelEl = null;
let hooks = { say: () => {}, refresh: () => {}, onLockOpened: () => {} };

export function initCloseups(el, callbacks) {
  panelEl = el;
  hooks = callbacks;
}

export function closePanel() {
  panelEl.hidden = true;
  panelEl.innerHTML = "";
}

function show(html) {
  panelEl.innerHTML = html;
  panelEl.hidden = false;
  panelEl.querySelector("[data-close]")?.addEventListener("click", () => {
    sfx.click();
    closePanel();
  });
}

export function showChart() {
  sfx.examine();
  show(`
    <div class="panel">
      <h2>🌊 TIDE CHART</h2>
      <svg class="chart-svg" viewBox="0 0 520 190" role="img" aria-label="Tide curve peaking at 07:42">
        <rect width="520" height="190" fill="#f8eed2"/>
        <path d="M30 140 C 110 140, 150 34, 215 34 C 285 34, 320 140, 400 140 L 470 140"
              fill="none" stroke="#1e6b7a" stroke-width="4"/>
        <line x1="30" y1="140" x2="480" y2="140" stroke="#7a5f30" stroke-dasharray="5 5"/>
        <circle cx="215" cy="34" r="7" fill="#b03a2e"/>
        <text x="232" y="40" font-family="Courier New" font-size="24" font-weight="bold" fill="#b03a2e">HIGH 07:42</text>
        <text x="34" y="166" font-family="Courier New" font-size="16" fill="#7a5f30">low 01:10</text>
        <text x="392" y="166" font-family="Courier New" font-size="16" fill="#7a5f30">low 13:55</text>
        <g font-size="30" text-anchor="middle" fill="#8a2e35" font-weight="bold">
          <circle cx="486" cy="42" r="21" fill="none" stroke="#8a2e35" stroke-width="3"/>
          <text x="486" y="53">☾</text>
          <circle cx="486" cy="96" r="21" fill="none" stroke="#8a2e35" stroke-width="3"/>
          <text x="486" y="107">≈</text>
          <circle cx="486" cy="150" r="21" fill="none" stroke="#8a2e35" stroke-width="3"/>
          <text x="486" y="161">⚿</text>
        </g>
      </svg>
      <p>The harbour's whole night on one curve. The tide turned at its highest —
         <strong>07:42</strong> — and somebody stamped the chart's edge with the three
         customs seals, top to bottom: <strong>moon, wave, key</strong>.</p>
      <p class="fine">A clue hidden in plain sight, framed and hung where everyone can read it.</p>
      <button class="close-btn" data-close>Step back</button>
    </div>`);
}

export function showLedger() {
  sfx.examine();
  show(`
    <div class="panel">
      <h2>📖 THE NIGHT LEDGER</h2>
      <p style="text-align:left">“Cargo in: tea, rope, one crate marked <em>do not stamp</em>.<br>
      Cargo out: none. The door takes three locks now — house rules since the flood of '19.</p>
      <p style="text-align:left">“The <strong>keypad</strong> takes the hour the tide turned; the wall clock
      remembers it, even stopped. The <strong>padlock</strong> key sleeps where the seals point.
      The <strong>chain wheel</strong> wants its crank, and the crank sleeps in my desk.”</p>
      <p class="fine">— E. Vane, night clerk. The last line is only a wet thumbprint.</p>
      <button class="close-btn" data-close>Close the ledger</button>
    </div>`);
}

export function showBooks() {
  sfx.examine();
  show(`
    <div class="panel">
      <h2>📚 CUSTOMS SHELF</h2>
      <p style="text-align:left">
        <em>Moonlight Duties</em> · <em>Waves &amp; Tariffs</em> · <em>Keys to the Harbour</em> ·
        <em>Stamps of the Realm</em> · <em>Anchors Aweigh, Form 9</em></p>
      <p>Three of the spines are polished bright by thumbs; the rest gather dust.
         Moonlight, Waves, Keys — in that order, left to right.</p>
      <button class="close-btn" data-close>Step back</button>
    </div>`);
}

export function showClock() {
  sfx.examine();
  show(`
    <div class="panel dark">
      <h2>🕢 THE STOPPED CLOCK</h2>
      <p style="font-size:64px">7:42</p>
      <p>Both hands froze the moment the water came under the door.
         Whatever happened tonight, it happened at <strong>seven forty-two</strong>.</p>
      <button class="close-btn" data-close>Step back</button>
    </div>`);
}

export function showSafe() {
  sfx.examine();
  const dialButtons = state.safeDials.map((face, i) =>
    `<button class="dial" data-dial="${i}" aria-label="Turn dial ${i + 1}">${SAFE_ICONS[face]}<small>${face.toUpperCase()}</small></button>`,
  ).join("");
  show(`
    <div class="panel dark">
      <h2>🔐 CUSTOMS WALL SAFE</h2>
      <p>Three brass dials, five faces each: moon, wave, key, star, anchor.
         Click a dial to turn it. The right order is written somewhere in this room.</p>
      <div class="dial-row">${dialButtons}</div>
      <p class="fine" id="safe-note">The mechanism is patient. It can wait for the tide.</p>
      <button class="close-btn" data-close>Step back</button>
    </div>`);
  panelEl.querySelectorAll("[data-dial]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const i = Number(btn.dataset.dial);
      const next = SAFE_FACES[(SAFE_FACES.indexOf(state.safeDials[i]) + 1) % SAFE_FACES.length];
      state.safeDials[i] = next;
      sfx.dial();
      btn.innerHTML = `${SAFE_ICONS[next]}<small>${next.toUpperCase()}</small>`;
      if (state.safeDials.every((face, j) => face === SAFE_ORDER[j])) {
        state.safeOpen = true;
        markProgress();
        sfx.unlock();
        hooks.say("Moon over wave over key — the safe sighs open. A brass key glints inside.");
        closePanel();
        hooks.refresh();
      }
    });
  });
}

export function showKeypad() {
  if (state.locks.keypad) {
    hooks.say("The keypad already glows green: OPEN.");
    return;
  }
  sfx.examine();
  let entry = "";
  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "⏎"];
  show(`
    <div class="panel dark" style="width:420px">
      <h2>⌨ DOOR KEYPAD</h2>
      <p>Four digits. The ledger says it takes the hour the tide turned.</p>
      <div class="code-display" id="code-display">····</div>
      <div class="keypad-grid">
        ${keys.map((k) => `<button data-key="${k}">${k}</button>`).join("")}
      </div>
      <p class="fine" id="keypad-note">Three wrong codes and it sulks for ten seconds. (It will not come to that.)</p>
      <button class="close-btn" data-close>Step back</button>
    </div>`);
  const display = panelEl.querySelector("#code-display");
  const note = panelEl.querySelector("#keypad-note");
  const render = () => { display.textContent = entry.padEnd(4, "·"); };
  panelEl.querySelectorAll("[data-key]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.key;
      sfx.keypadBeep();
      if (key === "C") entry = "";
      else if (key === "⏎") {
        if (entry === KEYPAD_CODE) {
          state.locks.keypad = true;
          markProgress();
          sfx.unlock();
          hooks.say("07:42 — the hour the tide turned. The keypad lock clicks open. (1 lock of 3, if it is your first.)");
          closePanel();
          hooks.onLockOpened("keypad");
          return;
        }
        sfx.denied();
        note.textContent = "A flat buzz. Not that hour. Think: when did the tide turn?";
        entry = "";
      } else if (entry.length < 4) entry += key;
      render();
    });
  });
}
