// hotspots.js — what every clickable thing in the room does, in chain order.
// Chain: rug → iron key → drawer → crank; painting → safe (chart seals) →
// brass key → padlock; crank → chain wheel; clock + ledger → keypad; door.
import {
  state, hasItem, giveItem, markProgress, allLocksOpen, locksOpenCount,
} from "./state.js";
import { LAYOUT } from "./room-art.js";
import { sfx } from "./audio.js";
import { showChart, showLedger, showBooks, showClock, showSafe, showKeypad } from "./closeups.js";

let hooks = { say: () => {}, refresh: () => {}, onWin: () => {} };

export function initHotspots(callbacks) {
  hooks = callbacks;
}

function lockOpened(name) {
  hooks.refresh();
  if (allLocksOpen()) {
    hooks.say("That was the last one — keypad, padlock and chain all open. Push the customs door!");
  }
}

export const HOTSPOTS = [
  { id: "keypad", box: LAYOUT.keypad, label: () => state.locks.keypad ? "Keypad — OPEN ✓" : "Door keypad — four digits",
    act: () => showKeypad() },
  { id: "padlock", box: LAYOUT.padlock, label: () => state.locks.padlock ? "Padlock — open ✓" : "Brass padlock",
    act: () => {
      if (state.locks.padlock) return hooks.say("The padlock hangs open, beaten.");
      if (hasItem("brassKey")) {
        state.locks.padlock = true;
        state.selected = null;
        markProgress();
        sfx.unlock();
        hooks.say(`The brass key turns like it was oiled yesterday. Padlock open — ${locksOpenCount()} of 3 locks.`);
        return lockOpened("padlock");
      }
      sfx.denied();
      hooks.say("A heavy brass padlock. It wants its own brass key, not optimism.");
    } },
  { id: "wheel", box: LAYOUT.wheel, label: () => state.locks.chain ? "Chain wheel — slack ✓" : "Chain wheel",
    act: () => {
      if (state.locks.chain) return hooks.say("The chain hangs slack. The wheel has done its work.");
      if (!state.crankAttached) {
        if (hasItem("crank")) {
          state.crankAttached = true;
          state.selected = null;
          markProgress();
          sfx.chainTurn();
          hooks.say("The crank seats onto the wheel with a square, satisfying clunk. Wind it — three turns.");
          return hooks.refresh();
        }
        sfx.denied();
        return hooks.say("A chain wheel with a bare square socket. It wants a crank handle.");
      }
      state.chainTurns += 1;
      sfx.chainTurn();
      if (state.chainTurns >= 3) {
        state.locks.chain = true;
        markProgress();
        sfx.unlock();
        hooks.say(`Third turn — the chain rattles down into its trough. Chain lock open — ${locksOpenCount()} of 3.`);
        return lockOpened("chain");
      }
      hooks.say(`The chain groans and gives a little. Turn ${state.chainTurns} of 3…`);
      hooks.refresh();
    } },
  { id: "door", box: LAYOUT.door, label: () => allLocksOpen() ? "The customs door — PUSH!" : "Customs door — three locks",
    act: () => {
      if (allLocksOpen()) return hooks.onWin();
      sfx.denied();
      const shut = ["keypad", "padlock", "chain"].filter((l) => !state.locks[l]);
      hooks.say(`The door does not move. Still holding: ${shut.join(", ")}.`);
    } },
  { id: "painting", box: LAYOUT.painting,
    label: () => !state.paintingMoved ? "Crooked seascape painting"
      : state.safeOpen ? "Wall safe — open" : "Wall safe — three dials",
    act: () => {
      if (!state.paintingMoved) {
        state.paintingMoved = true;
        markProgress();
        sfx.drawer();
        hooks.say("The painting swings aside on a hinge. Behind it: a customs wall safe with three symbol dials.");
        return hooks.refresh();
      }
      if (state.safeOpen && !state.brassKeyTaken) {
        state.brassKeyTaken = true;
        giveItem("brassKey");
        sfx.pickup();
        hooks.say("You take the brass key. Somewhere, a padlock just got nervous.");
        return hooks.refresh();
      }
      if (state.safeOpen) return hooks.say("The safe is empty but for dust and a stamp pad.");
      showSafe();
    } },
  { id: "chart", box: LAYOUT.chart, label: () => "Tide chart — clue in plain sight", act: () => showChart() },
  { id: "clock", box: LAYOUT.clock, label: () => "Wall clock — stopped at 7:42", act: () => showClock() },
  { id: "bookshelf", box: LAYOUT.bookshelf, label: () => "Customs bookshelf", act: () => showBooks() },
  { id: "porthole", box: LAYOUT.porthole, label: () => "Porthole — the sea, outside and rising",
    act: () => { sfx.splash(); hooks.say("Moonlight, harbour water, and a fish looking in like you are the exhibit."); } },
  { id: "ledger", box: LAYOUT.ledger, label: () => "The night ledger", act: () => showLedger() },
  { id: "drawer", box: LAYOUT.drawer,
    label: () => state.drawerOpen ? (state.crankTaken ? "Desk drawer — empty" : "Desk drawer — a crank!") : "Locked desk drawer",
    act: () => {
      if (!state.drawerOpen) {
        if (hasItem("ironKey")) {
          state.drawerOpen = true;
          state.selected = null;
          markProgress();
          sfx.drawer();
          hooks.say("The iron key turns. Inside the drawer: a heavy crank handle, and a smell of machine oil.");
          return hooks.refresh();
        }
        sfx.denied();
        return hooks.say("The desk drawer is locked. A small iron keyhole, recently oiled.");
      }
      if (!state.crankTaken) {
        state.crankTaken = true;
        giveItem("crank");
        sfx.pickup();
        hooks.say("You take the crank handle. Square socket, good weight — made for the chain wheel.");
        return hooks.refresh();
      }
      hooks.say("Forms, string, one heroic paperclip. Nothing else.");
    } },
  { id: "desk", box: LAYOUT.desk, label: () => "Clerk's desk",
    act: () => { sfx.examine(); hooks.say("Tea gone cold, forms in triplicate, and a ledger that explains more than it should."); } },
  { id: "rug", box: LAYOUT.rug, label: () => state.rugLifted ? "Rug — corner folded back" : "Worn harbour rug",
    act: () => {
      if (!state.rugLifted) {
        state.rugLifted = true;
        markProgress();
        sfx.splash();
        hooks.say("You fold back the sodden rug. Underneath, glinting on the boards: a small iron key.");
        return hooks.refresh();
      }
      if (!hasItem("ironKey") && !state.drawerOpen) {
        giveItem("ironKey");
        sfx.pickup();
        hooks.say("You take the iron key. Small, cold, and exactly drawer-shaped.");
        return hooks.refresh();
      }
      hooks.say("Wet wool and floorboards. The rug has given up its secret.");
    } },
  { id: "plant", box: LAYOUT.plant, label: () => "Harbour fern",
    act: () => {
      if (!state.coinTaken) {
        state.coinTaken = true;
        giveItem("coin");
        sfx.pickup();
        hooks.say("In the fern's pot: a stamped tide coin. Not a key — but a fine souvenir of the night you escaped.");
        return hooks.refresh();
      }
      hooks.say("The fern is thriving. The flood agrees with it.");
    } },
];

export function hotspotAt(px, py) {
  // Small, specific targets first (keypad, padlock, drawer) beat big ones (door, desk).
  const sorted = [...HOTSPOTS].sort((a, b) => a.box.w * a.box.h - b.box.w * b.box.h);
  return sorted.find(({ box }) =>
    px >= box.x && px <= box.x + box.w && py >= box.y && py <= box.y + box.h) || null;
}
