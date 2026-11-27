// store.js: one job — hold the budget state, keep it in this browser, and answer totals.

var STORE_KEY = 'jarful-budget-v1';

function loadState() {
  try {
    var raw = window.localStorage.getItem(STORE_KEY);
    if (raw) {
      var saved = JSON.parse(raw);
      if (saved && Array.isArray(saved.transactions) && Array.isArray(saved.bills) && Array.isArray(saved.goals)) {
        return saved;
      }
    }
  } catch (err) { /* a private window or a full store falls back to the seed */ }
  return JSON.parse(JSON.stringify(SEED_DATA));
}

function saveState(state) {
  try { window.localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (err) { /* keep going in memory */ }
}

var state = loadState();

function envelopeById(id) {
  return state.envelopes.find(function (e) { return e.id === id; }) || null;
}

function spentIn(envelopeId) {
  return sumCents(state.transactions, function (t) { return t.envelope === envelopeId ? t.amount : 0; });
}

function envelopeLeft(env) {
  return env.planned - spentIn(env.id);
}

function totalPlanned() {
  return sumCents(state.envelopes, function (e) { return e.planned; });
}

function totalSpent() {
  return sumCents(state.transactions, function (t) { return t.amount; });
}

function totalUnassigned() {
  return state.income.takeHome - totalPlanned();
}

function totalLeftInEnvelopes() {
  return state.envelopes.reduce(function (sum, env) { return sum + envelopeLeft(env); }, 0);
}

function unpaidBills() {
  return state.bills.filter(function (b) { return !b.paid; }).sort(function (a, b) { return a.day - b.day; });
}

function addTransaction(note, amountCents, envelopeId, date) {
  state.transactions.push({ date: date, note: note, envelope: envelopeId, amount: amountCents });
  state.transactions.sort(function (a, b) { return a.date < b.date ? -1 : 1; });
  saveState(state);
}

function moveMoney(fromId, toId, amountCents) {
  var from = envelopeById(fromId);
  var to = envelopeById(toId);
  if (!from || !to || fromId === toId || amountCents <= 0) return false;
  if (amountCents > from.planned) return false;
  from.planned -= amountCents;
  to.planned += amountCents;
  saveState(state);
  return true;
}

function toggleBill(billId) {
  var bill = state.bills.find(function (b) { return b.id === billId; });
  if (!bill) return false;
  bill.paid = !bill.paid;
  saveState(state);
  return true;
}

function contributeToGoal(goalId, amountCents) {
  var goal = state.goals.find(function (g) { return g.id === goalId; });
  if (!goal || amountCents <= 0) return false;
  goal.saved = Math.min(goal.target, goal.saved + amountCents);
  saveState(state);
  return true;
}

function resetDemo() {
  state = JSON.parse(JSON.stringify(SEED_DATA));
  saveState(state);
}
