// app.js: one job — route between sections and wire every control to the store.

var viewEl = document.getElementById('view');
var MONTHS = [
  { key: '2026-10', label: 'October 2026' },
  { key: '2026-11', label: 'November 2026' },
  { key: '2026-12', label: 'December 2026' }
];
var monthIndex = 1;

function currentMonth() { return MONTHS[monthIndex]; }

function updateMonthLabel() {
  document.getElementById('monthLabel').textContent = currentMonth().label;
  document.getElementById('prevMonth').disabled = monthIndex === 0;
  document.getElementById('nextMonth').disabled = monthIndex === MONTHS.length - 1;
}

function updateSidebar() {
  document.getElementById('sideUnassigned').textContent = formatMoney(totalUnassigned());
  document.getElementById('sideIncome').textContent = formatMoney(state.income.takeHome);
}

function route() {
  var hash = window.location.hash || '#/dashboard';
  var parts = hash.replace(/^#\//, '').split('/');
  var section = parts[0] || 'dashboard';
  var html;
  if (currentMonth().key !== '2026-11') {
    html = viewEmptyMonth(currentMonth().label);
  } else if (section === 'dashboard') {
    html = viewDashboard();
  } else if (section === 'envelopes') {
    html = viewEnvelopes();
  } else if (section === 'bills') {
    html = viewBills();
  } else if (section === 'goals') {
    html = viewGoals();
  } else if (section === 'calculators') {
    html = viewCalculators();
    viewEl.innerHTML = html;
    wireCalculators();
    markNav(section);
    updateSidebar();
    return;
  } else if (section === 'transactions') {
    html = viewTransactions(window.__txFilter || '');
  } else {
    html = viewDashboard();
    section = 'dashboard';
  }
  viewEl.innerHTML = html;
  markNav(section);
  updateSidebar();
}

function markNav(section) {
  document.querySelectorAll('.sidenav a').forEach(function (a) {
    a.classList.toggle('active', a.getAttribute('data-nav') === section);
  });
}

function rerender() {
  updateSidebar();
  route();
}

// --- envelope money moves ---
viewEl.addEventListener('click', function (event) {
  var moveBtn = event.target.closest('[data-move-from]');
  if (moveBtn) {
    var fromId = moveBtn.getAttribute('data-move-from');
    var amountInput = viewEl.querySelector('[data-move-amount="' + fromId + '"]');
    var targetSelect = viewEl.querySelector('[data-move-target="' + fromId + '"]');
    var msg = viewEl.querySelector('[data-move-msg="' + fromId + '"]');
    var cents = parseDollars(amountInput.value);
    if (cents === null || cents <= 0) { msg.textContent = 'Enter an amount above $0 first.'; return; }
    var ok = moveMoney(fromId, targetSelect.value, cents);
    if (ok) {
      msg.textContent = 'Moved ' + formatMoney(cents) + ' to ' + envelopeById(targetSelect.value).name + '.';
      setTimeout(rerender, 500);
    } else {
      msg.textContent = 'That is more than this envelope holds. Try a smaller amount.';
    }
    return;
  }
  var billBtn = event.target.closest('[data-bill]');
  if (billBtn) {
    toggleBill(billBtn.getAttribute('data-bill'));
    rerender();
    return;
  }
  var goalBtn = event.target.closest('[data-goal-add]');
  if (goalBtn) {
    var goalId = goalBtn.getAttribute('data-goal-add');
    var goalInput = viewEl.querySelector('[data-goal-amount="' + goalId + '"]');
    var goalMsg = viewEl.querySelector('[data-goal-msg="' + goalId + '"]');
    var goalCents = parseDollars(goalInput.value);
    if (goalCents === null || goalCents <= 0) { goalMsg.textContent = 'Enter an amount above $0 first.'; return; }
    contributeToGoal(goalId, goalCents);
    goalMsg.textContent = 'Added ' + formatMoney(goalCents) + ' to the goal.';
    setTimeout(rerender, 500);
  }
});

viewEl.addEventListener('change', function (event) {
  if (event.target.id === 'txFilter') {
    window.__txFilter = event.target.value;
    rerender();
  }
});

// --- calculators: live on every keystroke ---
function numValue(id, fallback) {
  var el = document.getElementById(id);
  var value = el ? parseFloat(el.value) : NaN;
  return isFinite(value) ? value : fallback;
}

function wireCalculators() {
  function renderAllocator() {
    var income = numValue('allocIncome', 6850);
    var needs = numValue('allocNeeds', 50);
    var wants = numValue('allocWants', 30);
    var save = numValue('allocSave', 20);
    var result = allocateEnvelopes(Math.round(income * 100), needs, wants, save);
    var el = document.getElementById('allocResult');
    if (!result) { el.innerHTML = '<p class="big-number">Set the shares above 0</p>'; return; }
    el.innerHTML = '<p class="big-number">' + formatMoney(result.needs + result.wants + result.savings) + ' split</p>' +
      '<ul class="calc-lines"><li>Needs: <strong>' + formatMoney(result.needs) + '</strong> (' + needs + '%)</li>' +
      '<li>Wants: <strong>' + formatMoney(result.wants) + '</strong> (' + wants + '%)</li>' +
      '<li>Savings &amp; debt: <strong>' + formatMoney(result.savings) + '</strong> (' + save + '%)</li></ul>';
  }
  function renderDebt() {
    var balance = numValue('debtBalance', 4200);
    var apr = numValue('debtApr', 22.9);
    var payment = numValue('debtPayment', 250);
    var result = payoffMonths(Math.round(balance * 100), apr, Math.round(payment * 100));
    var el = document.getElementById('debtResult');
    if (!result) { el.innerHTML = '<p class="big-number">Enter a balance and a payment</p>'; return; }
    if (result.never) {
      el.innerHTML = '<p class="big-number">It never clears</p><p class="calc-lines">The payment does not cover the monthly interest, so the balance grows. Raise the payment above ' + formatMoney(Math.round(balance * apr / 12)) + ' a month.</p>';
      return;
    }
    var years = Math.floor(result.months / 12);
    var months = result.months % 12;
    el.innerHTML = '<p class="big-number">Debt-free in ' + result.months + ' months</p>' +
      '<ul class="calc-lines"><li>That is about ' + (years > 0 ? years + ' year' + (years === 1 ? '' : 's') + ' and ' : '') + months + ' months</li>' +
      '<li>Interest paid along the way: <strong>' + formatMoney(result.interestCents) + '</strong></li>' +
      '<li>Total paid: <strong>' + formatMoney(result.totalCents) + '</strong></li></ul>';
  }
  function renderDuo() {
    var pot = numValue('duoPot', 400);
    var debts = [
      { name: 'Chase card', balanceCents: 420000, aprPct: 22.9 },
      { name: 'Store card', balanceCents: 90000, aprPct: 18.5 }
    ];
    var el = document.getElementById('duoResult');
    var monthlyInterest = debts.reduce(function (sum, d) { return sum + (d.balanceCents / 100) * (d.aprPct / 100 / 12); }, 0);
    if (pot <= monthlyInterest) {
      el.innerHTML = '<p class="big-number">This pot never clears them</p><p class="calc-lines">The two debts charge about ' + formatMoney(Math.round(monthlyInterest * 100)) + ' a month in interest alone. Raise the pot above that to make progress.</p>';
      return;
    }
    var result = comparePayoff(debts, Math.round(pot * 100));
    if (!result) { el.innerHTML = '<p class="big-number">Enter a monthly pot above $0</p>'; return; }
    el.innerHTML = '<p class="big-number">Avalanche saves ' + formatMoney(result.snowball.interestCents - result.avalanche.interestCents) + ' in interest</p>' +
      '<ul class="calc-lines"><li>Avalanche (' + result.avalanche.order.join(' then ') + '): ' + result.avalanche.months + ' months, ' + formatMoney(result.avalanche.interestCents) + ' interest</li>' +
      '<li>Snowball (' + result.snowball.order.join(' then ') + '): ' + result.snowball.months + ' months, ' + formatMoney(result.snowball.interestCents) + ' interest</li></ul>';
  }
  function renderGrocery() {
    var people = numValue('grocPeople', 4);
    var meals = numValue('grocMeals', 18);
    var cost = numValue('grocCost', 2.25);
    var result = groceryBudget(people, meals, Math.round(cost * 100));
    var el = document.getElementById('grocResult');
    el.innerHTML = '<p class="big-number">' + formatMoney(result.monthly) + ' a month</p>' +
      '<ul class="calc-lines"><li>' + formatMoney(result.weekly) + ' a week &middot; ' + formatMoney(result.perPersonWeekly) + ' per person a week</li>' +
      '<li>That is ' + formatMoney(result.monthly - 72000) + ' ' + (result.monthly >= 72000 ? 'above' : 'below') + ' the $720 groceries envelope</li></ul>';
  }
  ['allocIncome', 'allocNeeds', 'allocWants', 'allocSave'].forEach(function (id) {
    document.getElementById(id).addEventListener('input', renderAllocator);
  });
  ['debtBalance', 'debtApr', 'debtPayment'].forEach(function (id) {
    document.getElementById(id).addEventListener('input', renderDebt);
  });
  document.getElementById('duoPot').addEventListener('input', renderDuo);
  ['grocPeople', 'grocMeals', 'grocCost'].forEach(function (id) {
    document.getElementById(id).addEventListener('input', renderGrocery);
  });
  renderAllocator();
  renderDebt();
  renderDuo();
  renderGrocery();
}

// --- month switcher ---
document.getElementById('prevMonth').addEventListener('click', function () {
  if (monthIndex > 0) { monthIndex -= 1; updateMonthLabel(); rerender(); }
});
document.getElementById('nextMonth').addEventListener('click', function () {
  if (monthIndex < MONTHS.length - 1) { monthIndex += 1; updateMonthLabel(); rerender(); }
});

// --- add-spending modal ---
var modal = document.getElementById('txModal');
var txForm = document.getElementById('txForm');

function openModal() {
  var select = document.getElementById('txEnvelope');
  select.innerHTML = state.envelopes.map(function (e) {
    return '<option value="' + e.id + '">' + escapeHtml(e.name) + '</option>';
  }).join('');
  document.getElementById('txDate').value = '2026-11-25';
  document.getElementById('txMsg').textContent = '';
  modal.hidden = false;
  document.getElementById('txNote').focus();
}

function closeModal() {
  modal.hidden = true;
  txForm.reset();
}

document.getElementById('addTxBtn').addEventListener('click', openModal);
document.getElementById('txCancel').addEventListener('click', closeModal);
modal.addEventListener('click', function (event) { if (event.target === modal) closeModal(); });
document.addEventListener('keydown', function (event) { if (event.key === 'Escape' && !modal.hidden) closeModal(); });

txForm.addEventListener('submit', function (event) {
  event.preventDefault();
  var note = document.getElementById('txNote').value.trim();
  var cents = parseDollars(document.getElementById('txAmount').value);
  var envelopeId = document.getElementById('txEnvelope').value;
  var date = document.getElementById('txDate').value;
  var msg = document.getElementById('txMsg');
  if (!note || cents === null || cents <= 0 || !date) {
    msg.textContent = 'Fill in every field with a real amount first.';
    return;
  }
  addTransaction(note, cents, envelopeId, date);
  msg.textContent = 'Added ' + formatMoney(cents) + ' to ' + envelopeById(envelopeId).name + '.';
  setTimeout(function () { closeModal(); rerender(); }, 600);
});

updateMonthLabel();
updateSidebar();
window.addEventListener('hashchange', route);
route();
