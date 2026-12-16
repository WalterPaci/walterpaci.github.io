// Interpolate between two paths with matching control points to draw the ribbon.
function ribbon(start, end, count, opacity) {
  return Array.from({length: count}, (_, i) => {
    const t = i / (count - 1);
    const points = start.map((n, k) => Math.round(n + (end[k] - n) * t));
    const weight = (opacity * (0.32 + 0.68 * Math.pow(Math.cos(Math.PI * t), 2))).toFixed(2);
    return `<path opacity="${weight}" d="M${points.slice(0, 2)}C${points.slice(2)}"/>`;
  }).join('');
}

export function wave() {
  const treble = ribbon(
    [-20,112, 145,300, 225,-124, 465,135, 675,370, 705,-106, 915,124,
      1160,395, 1200,-130, 1390,132, 1505,274, 1570,122, 1620,132],
    [-20,190, 166,30, 267,385, 478,147, 683,-70, 820,359, 1020,150,
      1190,-30, 1240,351, 1440,142, 1520,55, 1545,167, 1620,180], 72, .87);
  const bass = ribbon(
    [-20,200, 190,25, 300,25, 540,166, 815,330, 985,40, 1200,154, 1380,252, 1440,102, 1620,205],
    [-20,151, 175,253, 314,274, 561,156, 775,53, 980,204, 1230,124, 1390,80, 1480,232, 1620,147], 44, .44);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 300" preserveAspectRatio="none">
    <defs><linearGradient id="silk">
      <stop stop-color="#446dd3"/><stop offset=".22" stop-color="#87c7ff"/>
      <stop offset=".39" stop-color="#6262f5"/><stop offset=".62" stop-color="#b5acff"/>
      <stop offset=".81" stop-color="#6097ff"/><stop offset="1" stop-color="#405edd"/>
    </linearGradient></defs>
    <g fill="none" stroke-width=".92" stroke="url(#silk)">${bass}${treble}</g>
  </svg>`;
}
