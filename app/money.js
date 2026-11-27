// money.js: one job — format dollars and do the small sums the budget needs.

function formatMoney(cents) {
  if (!isFinite(cents)) return '$0.00';
  const dollars = cents / 100;
  return dollars.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
}

function formatMoneyShort(cents) {
  const dollars = cents / 100;
  if (Math.abs(dollars) >= 1000) return '$' + Math.round(dollars).toLocaleString('en-US');
  return dollars.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
}

function parseDollars(text) {
  const cleaned = String(text).replace(/[^0-9.]/g, '');
  const value = parseFloat(cleaned);
  if (!isFinite(value) || value < 0) return null;
  return Math.round(value * 100);
}

function clampPercent(part, whole) {
  if (!whole || whole <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((part / whole) * 100)));
}

function sumCents(items, pick) {
  return items.reduce(function (total, item) { return total + pick(item); }, 0);
}

function monthsBetween(startCents, targetCents, monthlyCents) {
  if (monthlyCents <= 0) return null;
  const remaining = targetCents - startCents;
  if (remaining <= 0) return 0;
  return Math.ceil(remaining / monthlyCents);
}
