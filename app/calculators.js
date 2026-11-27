// calculators.js: one job — the three calculators' maths, pure functions of their inputs.

function allocateEnvelopes(incomeCents, needsPct, wantsPct, savingsPct) {
  var total = needsPct + wantsPct + savingsPct;
  if (total <= 0) return null;
  return {
    needs: Math.round(incomeCents * needsPct / total),
    wants: Math.round(incomeCents * wantsPct / total),
    savings: Math.round(incomeCents * savingsPct / total),
    split: [
      { label: 'Needs — rent, groceries, transport', pct: needsPct },
      { label: 'Wants — dining, fun, gifts', pct: wantsPct },
      { label: 'Savings & extra debt payoff', pct: savingsPct }
    ]
  };
}

function payoffMonths(balanceCents, aprPct, paymentCents) {
  var monthlyRate = aprPct / 100 / 12;
  var balance = balanceCents / 100;
  var payment = paymentCents / 100;
  if (payment <= 0 || balance <= 0) return null;
  if (monthlyRate > 0 && payment <= balance * monthlyRate) return { never: true };
  var months = 0;
  var interest = 0;
  var remaining = balance;
  while (remaining > 0 && months < 600) {
    var thisInterest = remaining * monthlyRate;
    interest += thisInterest;
    remaining += thisInterest;
    var paid = Math.min(payment, remaining);
    remaining -= paid;
    months += 1;
  }
  return { never: false, months: months, interestCents: Math.round(interest * 100), totalCents: Math.round((balance + interest) * 100) };
}

function comparePayoff(debts, monthlyCents) {
  if (!debts.length || monthlyCents <= 0) return null;
  // debts: [{name, balanceCents, aprPct}] — returns avalanche and snowball orders with totals.
  function simulate(order) {
    var copies = order.map(function (d) {
      return { name: d.name, balance: d.balanceCents / 100, apr: d.aprPct, paid: 0 };
    });
    var months = 0;
    var interest = 0;
    var payment = monthlyCents / 100;
    while (copies.some(function (d) { return d.balance > 0.005; }) && months < 600) {
      var active = copies.filter(function (d) { return d.balance > 0.005; });
      var target = active[0];
      copies.forEach(function (d) {
        if (d.balance <= 0.005) return;
        var thisInterest = d.balance * (d.apr / 100 / 12);
        interest += thisInterest;
        d.balance += thisInterest;
      });
      var left = payment;
      active.forEach(function (d) {
        if (d === target) return;
        var minimum = Math.min(25, d.balance);
        d.balance -= minimum;
        left -= minimum;
      });
      var pay = Math.min(left, target.balance);
      target.balance -= pay;
      left -= pay;
      // any leftover rolls to the next debt with a balance
      var i = 0;
      while (left > 0.005 && i < copies.length) {
        var next = copies[i];
        if (next.balance > 0.005) {
          var extra = Math.min(left, next.balance);
          next.balance -= extra;
          left -= extra;
        }
        i += 1;
      }
      months += 1;
    }
    return { months: months, interestCents: Math.round(interest * 100) };
  }
  var byApr = debts.slice().sort(function (a, b) { return b.aprPct - a.aprPct; });
  var byBalance = debts.slice().sort(function (a, b) { return a.balanceCents - b.balanceCents; });
  return {
    avalanche: Object.assign({ order: byApr.map(function (d) { return d.name; }) }, simulate(byApr)),
    snowball: Object.assign({ order: byBalance.map(function (d) { return d.name; }) }, simulate(byBalance))
  };
}

function groceryBudget(people, mealsAtHomePerWeek, costPerMealCents) {
  var weekly = people * mealsAtHomePerWeek * costPerMealCents;
  var monthly = Math.round(weekly * 52 / 12);
  return { weekly: weekly, monthly: monthly, perPersonWeekly: Math.round(weekly / Math.max(1, people)) };
}
