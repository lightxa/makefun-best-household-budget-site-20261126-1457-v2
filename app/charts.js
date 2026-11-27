// charts.js: one job — draw the site's charts as plain inline SVG, no library.

var CHART_COLORS = ['#14524f', '#2e7d4f', '#e8a13a', '#c4553b', '#7a5ea8', '#3a7ca8', '#1f7a6d', '#8a6d3b', '#a8567a', '#5f6f6c'];

function donutChart(segments, size) {
  var total = segments.reduce(function (sum, s) { return sum + s.value; }, 0);
  var radius = 70;
  var circumference = 2 * Math.PI * radius;
  var offset = 0;
  var circles = segments.map(function (seg, i) {
    var frac = total > 0 ? seg.value / total : 0;
    var dash = frac * circumference;
    var gap = circumference - dash;
    var circle = '<circle cx="90" cy="90" r="' + radius + '" fill="none" stroke="' + CHART_COLORS[i % CHART_COLORS.length] + '" stroke-width="26" stroke-dasharray="' + dash.toFixed(1) + ' ' + gap.toFixed(1) + '" stroke-dashoffset="' + (-offset).toFixed(1) + '" transform="rotate(-90 90 90)"/>';
    offset += dash;
    return circle;
  }).join('');
  var center = '<text x="90" y="84" text-anchor="middle" font-size="22" font-weight="700" fill="#0c3b3a">' + formatMoneyShort(total) + '</text>' +
    '<text x="90" y="106" text-anchor="middle" font-size="12" fill="#5f6f6c">spent so far</text>';
  // A faint full ring sits underneath so an empty month still reads as a chart, not a hole.
  var track = '<circle cx="90" cy="90" r="' + radius + '" fill="none" stroke="#ece6d2" stroke-width="26"/>';
  return '<svg viewBox="0 0 180 180" width="' + size + '" height="' + size + '" role="img" aria-label="Spending by envelope donut chart">' + track + circles + center + '</svg>';
}

function barChart(rows, maxValue) {
  var bars = rows.map(function (row, i) {
    var pct = maxValue > 0 ? Math.round((row.value / maxValue) * 100) : 0;
    var over = row.value > row.planned;
    var color = over ? '#c4553b' : CHART_COLORS[i % CHART_COLORS.length];
    return '<div class="mini-bar-row"><span class="mini-bar-label">' + escapeHtml(row.label) + '</span>' +
      '<span class="mini-bar-track"><i style="width:' + pct + '%;background:' + color + '"></i></span>' +
      '<span class="mini-bar-value">' + formatMoneyShort(row.value) + '</span></div>';
  }).join('');
  return '<div class="mini-bars">' + bars + '</div>';
}

function escapeHtml(text) {
  return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
