// state.js — everything the room remembers: inventory, locks, clues, timer.
export const ITEMS = {
  ironKey:  { icon: "🗝", name: "IRON KEY",  blurb: "A small iron key, cold from under the rug." },
  crank:    { icon: "⚙", name: "CRANK",     blurb: "A heavy crank handle with a square socket." },
  brassKey: { icon: "🔑", name: "BRASS KEY", blurb: "A bright brass key, still warm from the safe." },
  coin:     { icon: "🪙", name: "TIDE COIN", blurb: "A customs token stamped with a wave. A keepsake, maybe." },
};

export const SAFE_ORDER = ["moon", "wave", "key"];
export const SAFE_FACES = ["moon", "wave", "key", "star", "anchor"];
export const SAFE_ICONS = { moon: "☾", wave: "≈", key: "⚿", star: "★", anchor: "⚓" };
export const KEYPAD_CODE = "0742";

export function freshState() {
  return {
    started: false,
    won: false,
    startAt: 0,
    penaltySeconds: 0,
    hintsUsed: 0,
    lastProgressAt: 0,
    inventory: [],
    selected: null,
    rugLifted: false,
    lampOn: true,
    drawerOpen: false,
    crankTaken: false,
    paintingMoved: false,
    safeDials: ["star", "anchor", "moon"],
    safeOpen: false,
    brassKeyTaken: false,
    coinTaken: false,
    locks: { keypad: false, padlock: false, chain: false },
    crankAttached: false,
    chainTurns: 0,
    examined: new Set(),
  };
}

export const state = freshState();

export function resetState() {
  Object.assign(state, freshState());
}

export function hasItem(id) {
  return state.inventory.includes(id);
}

export function giveItem(id) {
  if (!hasItem(id)) state.inventory.push(id);
  markProgress();
}

export function markProgress() {
  state.lastProgressAt = performance.now();
}

export function elapsedSeconds() {
  if (!state.started) return 0;
  const base = state.won ? state.finalSeconds : (performance.now() - state.startAt) / 1000;
  return Math.floor(base) + state.penaltySeconds;
}

export function formatClock(totalSeconds) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
}

export function locksOpenCount() {
  return Object.values(state.locks).filter(Boolean).length;
}

export function allLocksOpen() {
  return locksOpenCount() === 3;
}

// The next sensible objective, derived from how far the chain has run.
export function currentObjective() {
  if (state.won) return "You are out. The tide can have the room.";
  if (allLocksOpen()) return "All three locks are open — push the customs door!";
  const open = locksOpenCount();
  if (open > 0) return `${open} of 3 locks open. The door still holds — keep working the room.`;
  if (state.safeOpen && !state.brassKeyTaken) return "The safe is open. Take what the clerk hid inside.";
  if (state.paintingMoved && !state.safeOpen) return "A wall safe behind the painting. Its three dials want an order the room already shows.";
  if (state.drawerOpen && !state.crankTaken) return "The desk drawer is open. Take the crank handle.";
  if (hasItem("ironKey") && !state.drawerOpen) return "The iron key looks like it fits the desk drawer.";
  if (!state.rugLifted) return "Three locks on the door, water at your shoes. Search the room — start low.";
  return "Find a way through the customs door: keypad, padlock, chain wheel.";
}

// Progressive hints, in the order the puzzle chain actually runs.
export function nextHint() {
  if (!state.rugLifted) return "Clerks hide spare keys where feet wipe. Look under the rug.";
  if (!hasItem("ironKey") && !state.drawerOpen) return "Something glinted under the rug. Take it.";
  if (!state.drawerOpen) return "Use the iron key on the desk drawer (bottom left).";
  if (!state.crankTaken) return "The open drawer holds a crank handle. Take it.";
  if (!state.paintingMoved) return "That seascape hangs crooked, and nobody straightens a painting over nothing.";
  if (!state.safeOpen) return "The tide chart is stamped with three seals, top to bottom. Set the safe dials in that order.";
  if (!state.brassKeyTaken) return "Take the brass key from the safe.";
  if (!state.locks.padlock) return "The brass key fits the door's padlock.";
  if (!state.locks.chain) return "Fit the crank to the chain wheel beside the door and wind it three times.";
  if (!state.locks.keypad) return "The ledger says the keypad takes the hour the tide turned. The stopped clock remembers it — four digits.";
  return "Every lock is open. Push the door.";
}
