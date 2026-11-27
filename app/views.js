// views.js: one job — turn the budget state into the HTML of each section.

function kpiCard(label, big, sub, pill) {
  return '<div class="card"><p class="card-label">' + label + '</p>' +
    '<p class="big-number">' + big + '</p>' +
    '<p class="card-sub">' + sub + '</p>' + (pill || '') + '</div>';
}

function viewDashboard() {
  var planned = totalPlanned();
  var spent = totalSpent();
  var left = totalLeftInEnvelopes();
  var topEnvelopes = state.envelopes
    .map(function (e) { return { label: e.name, value: spentIn(e.id), planned: e.planned }; })
    .sort(function (a, b) { return b.value - a.value; })
    .slice(0, 6);
  var donutSegments = state.envelopes
    .map(function (e) { return { label: e.name, value: spentIn(e.id) }; })
    .filter(function (s) { return s.value > 0; })
    .sort(function (a, b) { return b.value - a.value; });
  var upcoming = unpaidBills().slice(0, 3);
  var allUnpaid = unpaidBills();
  var recent = state.transactions.slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; }).slice(0, 5);
  var legend = donutSegments.slice(0, 6).map(function (s, i) {
    return '<li><span class="swatch" style="background:' + CHART_COLORS[i % CHART_COLORS.length] + '"></span>' + escapeHtml(s.label) + '<span class="amt">' + formatMoney(s.value) + '</span></li>';
  }).join('');
  var billsHtml = upcoming.map(function (b) {
    return '<div class="bill-row"><div><div class="bill-name">' + escapeHtml(b.name) + '</div>' +
      '<div class="bill-meta">Due November ' + b.day + ' &middot; from the ' + escapeHtml(envelopeById(b.envelope).name) + ' envelope</div></div>' +
      '<span class="bill-amt">' + formatMoney(b.amount) + '</span></div>';
  }).join('');
  var goalsHtml = state.goals.slice(0, 2).map(function (g) {
    var pct = clampPercent(g.saved, g.target);
    return '<div style="margin-bottom:14px"><div class="bar-row"><strong>' + escapeHtml(g.name) + '</strong><span>' + formatMoney(g.saved) + ' of ' + formatMoney(g.target) + '</span></div>' +
      '<div class="bar"><i style="width:' + pct + '%"></i></div>' +
      '<p class="card-sub">' + pct + '% there &middot; ' + formatMoney(g.target - g.saved) + ' to go</p></div>';
  }).join('');
  var recentHtml = recent.map(function (t) {
    var env = envelopeById(t.envelope);
    return '<tr><td>' + t.date.slice(5) + '</td><td><span class="tx-note">' + escapeHtml(t.note) + '</span><br><span class="tx-sub">' + escapeHtml(env ? env.name : '') + '</span></td><td class="num">' + formatMoney(t.amount) + '</td></tr>';
  }).join('');

  return '<h1>November, planned before it is spent</h1>' +
    '<p class="view-intro">Take-home pay arrives, every dollar gets an envelope, and the envelopes tell the truth as the month goes on. Nothing here is a guess: these are the Alvarez household\u2019s real November figures.</p>' +
    '<div class="grid kpi">' +
    kpiCard('Take-home pay', formatMoney(state.income.takeHome), 'Maya $3,850 + Daniel $3,000') +
    kpiCard('Planned in envelopes', formatMoney(planned), '12 envelopes &middot; $0 left unassigned', '<span class="pill ok">Every dollar has a job</span>') +
    kpiCard('Spent so far', formatMoney(spent), formatMoney(left) + ' still sitting in envelopes') +
    kpiCard('Bills still to pay', formatMoney(sumCents(allUnpaid, function (b) { return b.amount; })), allUnpaid.length + ' bills left in November', '<a class="card-link" href="#/bills">See the bill calendar &rarr;</a>') +
    '</div>' +
    '<div class="grid two" style="margin-top:16px">' +
    '<div class="card"><h2>Where the money went</h2><div class="donut-wrap">' + donutChart(donutSegments, 180) + '<ul class="donut-legend">' + legend + '</ul></div>' +
    '<p class="card-sub">Rent and the extra debt payment are the two biggest slices, on purpose. The envelope method puts the big, boring jobs first.</p></div>' +
    '<div class="card"><h2>Biggest envelopes this month</h2>' + barChart(topEnvelopes, Math.max.apply(null, topEnvelopes.map(function (r) { return r.planned; }))) +
    '<p class="card-sub">Bars show what is spent; red means an envelope went over its plan. <a href="#/envelopes">Open the envelopes &rarr;</a></p></div>' +
    '</div>' +
    '<div class="grid two" style="margin-top:16px">' +
    '<div class="card"><h2>Coming up: bills to pay</h2><div class="bill-list">' + billsHtml + '</div>' +
    '<a class="card-link" href="#/bills">Full bill calendar &rarr;</a></div>' +
    '<div class="card"><h2>Savings goals, at a glance</h2>' + goalsHtml +
    '<a class="card-link" href="#/goals">All four goals &rarr;</a></div>' +
    '</div>' +
    '<div class="card" style="margin-top:16px"><h2>Latest spending</h2>' +
    '<table><thead><tr><th>Date</th><th>What</th><th class="num">Amount</th></tr></thead><tbody>' + recentHtml + '</tbody></table>' +
    '<a class="card-link" href="#/transactions">Full ledger &rarr;</a></div>';
}

function envelopeCard(env) {
  var spent = spentIn(env.id);
  var left = env.planned - spent;
  var pct = clampPercent(spent, env.planned);
  var barClass = left < 0 ? 'bar over' : (left < env.planned * 0.15 ? 'bar amber' : 'bar');
  var leftClass = left < 0 ? 'env-left over' : (left < env.planned * 0.15 ? 'env-left low' : 'env-left ok');
  var leftText = left < 0 ? formatMoney(-left) + ' over' : formatMoney(left) + ' left';
  var options = state.envelopes.filter(function (e) { return e.id !== env.id; }).map(function (e) {
    return '<option value="' + e.id + '">' + escapeHtml(e.name) + '</option>';
  }).join('');
  return '<div class="card env-card"><h3>' + escapeHtml(env.name) + '<span class="planned">planned ' + formatMoney(env.planned) + '</span></h3>' +
    '<div class="env-amounts"><span class="env-spent">' + formatMoney(spent) + '</span><span class="' + leftClass + '">' + leftText + '</span></div>' +
    '<div class="' + barClass + '"><i style="width:' + pct + '%"></i></div>' +
    '<div class="bar-row"><span>' + pct + '% used</span><span>' + formatMoney(env.planned - spent) + ' remains</span></div>' +
    '<p class="env-note">' + escapeHtml(env.note) + '</p>' +
    '<div class="env-actions"><input type="number" min="1" step="1" placeholder="$" aria-label="Dollars to move from ' + escapeHtml(env.name) + '" data-move-amount="' + env.id + '" style="width:84px">' +
    '<select aria-label="Move money to" data-move-target="' + env.id + '">' + options + '</select>' +
    '<button type="button" data-move-from="' + env.id + '">Move money</button></div>' +
    '<p class="form-msg" data-move-msg="' + env.id + '"></p></div>';
}

function viewEnvelopes() {
  var unassigned = totalUnassigned();
  var cards = state.envelopes.map(envelopeCard).join('');
  return '<h1>Envelopes: every dollar, one job</h1>' +
    '<p class="view-intro">Payday fills the envelopes first, then the month spends out of them. A card turns amber under 15% left and red when it goes over. Move money between envelopes any time; the totals follow.</p>' +
    '<div class="grid kpi" style="margin-bottom:16px">' +
    kpiCard('Take-home pay', formatMoney(state.income.takeHome), 'November 2026') +
    kpiCard('Planned', formatMoney(totalPlanned()), 'Across ' + state.envelopes.length + ' envelopes') +
    kpiCard('Spent', formatMoney(totalSpent()), 'From ' + state.transactions.length + ' entries') +
    kpiCard('Unassigned', formatMoney(unassigned), unassigned === 0 ? 'Zero-based: nothing left floating' : 'Give this a job before the month runs') +
    '</div>' +
    '<div class="env-grid">' + cards + '</div>';
}

function viewBills() {
  var year = 2026, month = 10; // November
  var firstWeekday = new Date(year, month, 1).getDay();
  var daysInMonth = new Date(year, month + 1, 0).getDate();
  var cells = '';
  ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].forEach(function (d) { cells += '<div class="cal-head">' + d + '</div>'; });
  for (var i = 0; i < firstWeekday; i++) cells += '<div class="cal-day empty"></div>';
  for (var day = 1; day <= daysInMonth; day++) {
    var dayBills = state.bills.filter(function (b) { return b.day === day; });
    var chips = dayBills.map(function (b) {
      return '<button type="button" class="bill-chip' + (b.paid ? ' paid' : '') + '" data-bill="' + b.id + '" title="Tap to mark ' + (b.paid ? 'unpaid' : 'paid') + '">' + escapeHtml(b.name.split(' — ')[0]) + ' &middot; ' + formatMoneyShort(b.amount) + (b.paid ? ' ✓' : '') + '</button>';
    }).join('');
    cells += '<div class="cal-day' + (day === 25 ? ' today' : '') + '"><span class="dnum">' + day + '</span>' + chips + '</div>';
  }
  var due = sumCents(state.bills, function (b) { return b.amount; });
  var paidSum = sumCents(state.bills.filter(function (b) { return b.paid; }), function (b) { return b.amount; });
  var unpaidSorted = unpaidBills();
  var nextDue = unpaidSorted[0] || null;
  var rows = state.bills.slice().sort(function (a, b) { return a.day - b.day; }).map(function (b) {
    return '<div class="bill-row"><div><div class="bill-name">' + escapeHtml(b.name) + '</div>' +
      '<div class="bill-meta">Due November ' + b.day + ' &middot; ' + escapeHtml(envelopeById(b.envelope).name) + ' envelope</div></div>' +
      '<span class="bill-amt">' + formatMoney(b.amount) + '</span>' +
      '<button type="button" class="' + (b.paid ? 'btn-solid' : 'btn-ghost') + '" data-bill="' + b.id + '">' + (b.paid ? 'Paid ✓' : 'Mark paid') + '</button></div>';
  }).join('');
  return '<h1>Bill calendar: nothing due is a surprise</h1>' +
    '<p class="view-intro">Every fixed bill sits on its due date. Tap a bill on the calendar, or its button below, to mark it paid. Today is November 25.</p>' +
    '<div class="grid kpi" style="margin-bottom:16px">' +
    kpiCard('Due in November', formatMoney(due), state.bills.length + ' bills on the calendar') +
    kpiCard('Paid so far', formatMoney(paidSum), state.bills.filter(function (b) { return b.paid; }).length + ' of ' + state.bills.length + ' bills') +
    kpiCard('Still to pay', formatMoney(due - paidSum), state.bills.filter(function (b) { return !b.paid; }).length + ' bills left') +
    kpiCard('Next due', nextDue ? escapeHtml(nextDue.name.split(' — ')[0]) : 'All paid', nextDue ? 'November ' + nextDue.day + ' &middot; ' + formatMoney(nextDue.amount) : 'Nothing left this month') +
    '</div>' +
    '<div class="card" style="margin-bottom:16px"><div class="cal">' + cells + '</div></div>' +
    '<div class="card"><h2>All bills, in due order</h2><div class="bill-list">' + rows + '</div></div>';
}

function viewGoals() {
  var cards = state.goals.map(function (g) {
    var pct = clampPercent(g.saved, g.target);
    var remaining = g.target - g.saved;
    var months = g.monthly > 0 ? monthsBetween(g.saved, g.target, g.monthly) : null;
    var funded = remaining <= 0;
    return '<div class="card"><div class="goal-head"><h3>' + escapeHtml(g.name) + '</h3><span class="goal-pct">' + pct + '%</span></div>' +
      '<div class="bar-row"><strong>' + formatMoney(g.saved) + '</strong><span>goal ' + formatMoney(g.target) + '</span></div>' +
      '<div class="bar' + (funded ? ' amber' : '') + '"><i style="width:' + pct + '%"></i></div>' +
      '<p class="env-note">' + escapeHtml(g.note) + '</p>' +
      '<p class="card-sub">' + (funded ? 'Funded in full. Well done.' : formatMoney(remaining) + ' to go' + (months !== null ? ' &middot; about ' + months + ' month' + (months === 1 ? '' : 's') + ' at ' + formatMoney(g.monthly) + ' a month' : '')) + '</p>' +
      (funded ? '' : '<div class="goal-actions"><input type="number" min="1" step="1" placeholder="$ amount" aria-label="Contribution to ' + escapeHtml(g.name) + '" data-goal-amount="' + g.id + '">' +
      '<button type="button" class="btn-solid" data-goal-add="' + g.id + '">Add to goal</button></div>' +
      '<p class="form-msg" data-goal-msg="' + g.id + '"></p>') +
      '</div>';
  }).join('');
  var totalSaved = sumCents(state.goals, function (g) { return g.saved; });
  var totalTarget = sumCents(state.goals, function (g) { return g.target; });
  return '<h1>Savings goals: slow money, on purpose</h1>' +
    '<p class="view-intro">The savings envelope feeds these goals every payday. Add money to any goal and its progress, and the months left, update at once.</p>' +
    '<div class="grid kpi" style="margin-bottom:16px">' +
    kpiCard('Saved across goals', formatMoney(totalSaved), 'Of ' + formatMoney(totalTarget) + ' in goals') +
    kpiCard('Overall progress', clampPercent(totalSaved, totalTarget) + '%', 'Four goals, one funded in full', '<span class="pill ok">Home office: funded</span>') +
    kpiCard('Going in monthly', formatMoney(sumCents(state.goals, function (g) { return g.monthly; })), 'From the savings envelope') +
    kpiCard('Biggest goal', 'Emergency fund', formatMoney(state.goals[0].saved) + ' of ' + formatMoney(state.goals[0].target) + ' saved') +
    '</div>' +
    '<div class="goal-grid">' + cards + '</div>';
}

function viewCalculators() {
  return '<h1>Calculators that do the arithmetic</h1>' +
    '<p class="view-intro">Three tools the household actually uses: split a paycheque into envelopes, see when a debt dies, and set a grocery budget that fits real meals. Every number updates as you type.</p>' +
    '<div class="calc-grid">' +
    '<div class="card"><h2>Envelope allocator</h2>' +
    '<p class="card-sub">Split take-home pay by the 50 / 30 / 20 rule, then tune the shares.</p>' +
    '<label class="calc-field">Monthly take-home pay (USD)<input type="number" id="allocIncome" value="6850" min="0" step="50"></label>' +
    '<label class="calc-field">Needs %<input type="number" id="allocNeeds" value="50" min="0" max="100" step="5"></label>' +
    '<label class="calc-field">Wants %<input type="number" id="allocWants" value="30" min="0" max="100" step="5"></label>' +
    '<label class="calc-field">Savings &amp; debt %<input type="number" id="allocSave" value="20" min="0" max="100" step="5"></label>' +
    '<div class="calc-result" id="allocResult"></div>' +
    '<p class="calc-note">The shares are rescaled if they do not add to 100, so the split always covers the whole paycheque.</p></div>' +
    '<div class="card"><h2>Debt payoff</h2>' +
    '<p class="card-sub">One debt, one monthly payment: when is it gone, and what does it cost?</p>' +
    '<label class="calc-field">Balance owed (USD)<input type="number" id="debtBalance" value="4200" min="0" step="50"></label>' +
    '<label class="calc-field">APR %<input type="number" id="debtApr" value="22.9" min="0" max="60" step="0.1"></label>' +
    '<label class="calc-field">Monthly payment (USD)<input type="number" id="debtPayment" value="250" min="0" step="10"></label>' +
    '<div class="calc-result" id="debtResult"></div>' +
    '<p class="calc-note">Pay more than the interest each month or the balance never falls. The Alvarez card is $4,200 at 22.9% APR; $250 a month clears it in about 21 months.</p></div>' +
    '<div class="card"><h2>Avalanche vs snowball</h2>' +
    '<p class="card-sub">Two debts, one monthly pot. Highest APR first, or smallest balance first?</p>' +
    '<label class="calc-field">Monthly pot for both debts (USD)<input type="number" id="duoPot" value="400" min="0" step="10"></label>' +
    '<div class="calc-result" id="duoResult"></div>' +
    '<p class="calc-note">Debts: the card, $4,200 at 22.9%, and the store card, $900 at 18.5%. Avalanche usually costs less interest; snowball clears a whole debt sooner, which keeps some households going.</p></div>' +
    '<div class="card"><h2>Grocery budget</h2>' +
    '<p class="card-sub">From mouths and meals, not from a guess.</p>' +
    '<label class="calc-field">People in the household<input type="number" id="grocPeople" value="4" min="1" max="12" step="1"></label>' +
    '<label class="calc-field">Meals cooked at home, per week<input type="number" id="grocMeals" value="18" min="0" max="21" step="1"></label>' +
    '<label class="calc-field">Cost per meal, per person (USD)<input type="number" id="grocCost" value="2.25" min="0" step="0.25"></label>' +
    '<div class="calc-result" id="grocResult"></div>' +
    '<p class="calc-note">The Alvarez household: 4 people, 18 home meals a week, about $2.25 a plate. That lands near the $720 groceries envelope.</p></div>' +
    '</div>';
}

function viewTransactions(filterEnvelope) {
  var rows = state.transactions.slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; });
  if (filterEnvelope) rows = rows.filter(function (t) { return t.envelope === filterEnvelope; });
  var options = '<option value="">All envelopes</option>' + state.envelopes.map(function (e) {
    return '<option value="' + e.id + '"' + (filterEnvelope === e.id ? ' selected' : '') + '>' + escapeHtml(e.name) + '</option>';
  }).join('');
  var body = rows.map(function (t) {
    var env = envelopeById(t.envelope);
    return '<tr><td>' + t.date + '</td><td><span class="tx-note">' + escapeHtml(t.note) + '</span></td><td>' + escapeHtml(env ? env.name : '') + '</td><td class="num">' + formatMoney(t.amount) + '</td></tr>';
  }).join('');
  return '<h1>The ledger: every dollar out, in order</h1>' +
    '<p class="view-intro">Newest first. Filter by envelope to see one jar\u2019s whole story, or add spending from the top bar and watch it land here.</p>' +
    '<div class="grid kpi" style="margin-bottom:16px">' +
    kpiCard('Entries', String(state.transactions.length), 'In November 2026') +
    kpiCard('Total spent', formatMoney(totalSpent()), 'Across all envelopes') +
    kpiCard('Biggest single spend', formatMoney(Math.max.apply(null, state.transactions.map(function (t) { return t.amount; }))), 'November rent, on the 1st') +
    kpiCard('Showing', filterEnvelope ? escapeHtml(envelopeById(filterEnvelope).name) : 'All envelopes', rows.length + ' entries &middot; ' + formatMoney(sumCents(rows, function (t) { return t.amount; }))) +
    '</div>' +
    '<div class="card"><div class="filter-row"><label for="txFilter">Envelope</label><select id="txFilter">' + options + '</select>' +
    '<span class="card-sub" style="margin:0">Filter updates the table at once.</span></div>' +
    '<table><thead><tr><th>Date</th><th>What</th><th>Envelope</th><th class="num">Amount</th></tr></thead><tbody>' + body + '</tbody></table></div>';
}

function viewEmptyMonth(label) {
  return '<h1>' + escapeHtml(label) + '</h1>' +
    '<div class="card"><h2>No records for this month yet</h2>' +
    '<p>The Alvarez household started tracking with Jarful in November 2026, so October and December hold no entries yet. The envelopes, bills and goals all live in November.</p>' +
    '<p><a class="btn-solid" href="#/dashboard" style="text-decoration:none">Back to November 2026</a></p></div>';
}
