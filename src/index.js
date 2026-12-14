/**
 * coinplayhub-calc: the maths behind the free calculators at https://coinplayhub.bet/tools/
 * Crypto investing (APR/APY, DCA, profit, staking, liquidation), betting maths (odds, Kelly,
 * parlay, wagering, bonus EV) and gaming maths (sensitivity, cm/360, FOV, K/D, gacha).
 * Plain functions, no dependencies. MIT licensed.
 */

export const finance = {
  stake: function (P, ratePct, type, n, days) {
    var r = ratePct / 100, y = days / 365, final, apy;
    if (type === 'apy') { final = P * Math.pow(1 + r, y); apy = r; }
    else if (!n) { final = P * (1 + r * y); apy = r; }
    else { final = P * Math.pow(1 + r / n, n * y); apy = Math.pow(1 + r / n, n) - 1; }
    return { final: final, earned: final - P, apy: apy * 100 };
  },
  aprToApy: function (aprPct, n) { var r = aprPct / 100; return (n ? Math.pow(1 + r / n, n) - 1 : r) * 100; },
  apyToApr: function (apyPct, n) { var r = apyPct / 100; return (n ? n * (Math.pow(1 + r, 1 / n) - 1) : r) * 100; },
  dca: function (amount, feePct, prices, current) {
    var coins = 0, invested = 0;
    prices.forEach(function (p) { invested += amount; coins += amount * (1 - feePct / 100) / p; });
    var value = coins * current;
    return { buys: prices.length, invested: invested, coins: coins, avg: invested / coins, value: value,
             pl: value - invested, roi: (value - invested) / invested * 100 };
  },
  mining: function (o) {
    var share = o.hashTH / (o.netEH * 1e6);
    var btcDay = share * 144 * (o.reward + o.blockFees) * (1 - o.poolPct / 100);
    var rev = btcDay * o.price, cost = o.watts / 1000 * 24 * o.kwh;
    return { btcDay: btcDay, revenue: rev, cost: cost, profit: rev - cost, month: (rev - cost) * 30 };
  },
  wagering: function (bonus, deposit, mult, appliesBoth, contribPct, avgBet) {
    var base = appliesBoth ? bonus + deposit : bonus;
    var turnover = base * mult / (contribPct / 100);
    return { base: base, turnover: turnover, bets: avgBet > 0 ? Math.ceil(turnover / avgBet) : NaN };
  },
  bonusEv: function (bonus, deposit, mult, appliesBoth, edgePct) {
    var turnover = (appliesBoth ? bonus + deposit : bonus) * mult;
    var loss = turnover * edgePct / 100;
    return { turnover: turnover, loss: loss, ev: bonus - loss };
  },
  kelly: function (dec, pPct, bankroll, fraction) {
    var b = dec - 1, p = pPct / 100, q = 1 - p;
    var f = (b * p - q) / b;
    return { edge: (p * dec - 1) * 100, full: f * 100, used: Math.max(0, f * fraction) * 100,
             stake: Math.max(0, f * fraction) * bankroll };
  },
  rtp: function (rtpPct, stake, bets) {
    var w = stake * bets, ret = w * rtpPct / 100;
    return { edge: 100 - rtpPct, wagered: w, ret: ret, loss: w - ret };
  },
  tax: function (proceeds, cost, fees, allowance, ratePct) {
    var gain = proceeds - cost - fees;
    var taxable = Math.max(0, gain - allowance);
    var tax = taxable * ratePct / 100;
    return { gain: gain, taxable: taxable, tax: tax, net: proceeds - fees - tax };
  },
  parlay: function (legs, stake) {
    var odds = legs.reduce(function (a, b) { return a * b; }, 1);
    return { odds: odds, ret: odds * stake, profit: odds * stake - stake, prob: 100 / odds };
  },
  // Exact decimal shift of a numeric string by k places (wei/gwei/ether); null if not a plain number
  shiftDec: function (str, k) {
    str = String(str).trim();
    if (!/^(\d+\.?\d*|\.\d+)$/.test(str)) return null;
    var parts = str.split('.'), i = parts[0] || '', f = parts[1] || '', digits = i + f, point = i.length + k;
    if (point < 0) { digits = '0'.repeat(-point) + digits; point = 0; }
    if (point > digits.length) digits += '0'.repeat(point - digits.length);
    var ip = digits.slice(0, point).replace(/^0+/, '') || '0', fp = digits.slice(point).replace(/0+$/, '');
    return fp ? ip + '.' + fp : ip;
  },
  profit: function (invest, buy, sell, buyFeePct, sellFeePct) {
    var coins = invest * (1 - buyFeePct / 100) / buy, back = coins * sell * (1 - sellFeePct / 100);
    return { coins: coins, back: back, profit: back - invest, roi: (back - invest) / invest * 100 };
  },
  compound: function (start, topup, ratePct, n, years) {
    var g = Math.pow(1 + ratePct / 100 / n, n / 12) - 1, months = Math.round(years * 12), bal = start;
    for (var m = 0; m < months; m++) bal = bal * (1 + g) + topup;
    var paid = start + topup * months;
    return { final: bal, paid: paid, interest: bal - paid, months: months };
  },
  il: function (aPct, bPct, deposit) {
    var ra = 1 + aPct / 100, rb = 1 + bPct / 100, k = ra / rb;
    var il = 2 * Math.sqrt(k) / (1 + k) - 1, hold = deposit / 2 * ra + deposit / 2 * rb;
    return { il: il * 100, hold: hold, pool: hold * (1 + il), diff: hold * il };
  },
  breakEven: function (buy, buyFeePct, sellFeePct, targetPct) {
    var be = buy / ((1 - buyFeePct / 100) * (1 - sellFeePct / 100)), tp = be * (1 + targetPct / 100);
    return { be: be, rise: (be / buy - 1) * 100, tp: tp, tpRise: (tp / buy - 1) * 100 };
  },
  avgCost: function (coins, avg, add, price, feePct) {
    var newCoins = add * (1 - feePct / 100) / price, total = coins + newCoins, cost = coins * avg + add;
    var newAvg = cost / total;
    return { newAvg: newAvg, change: avg > 0 ? (newAvg / avg - 1) * 100 : NaN, total: total, cost: cost };
  },
  liquidation: function (side, entry, lev, mmPct) {
    var mm = mmPct / 100;
    var liq = side === 'short' ? entry * (1 + 1 / lev - mm) : entry * (1 - 1 / lev + mm);
    return { liq: liq, move: (liq / entry - 1) * 100 };
  },
  positionSize: function (balance, riskPct, entry, stop) {
    var amount = balance * riskPct / 100, coins = amount / Math.abs(entry - stop), value = coins * entry;
    return { amount: amount, coins: coins, value: value, lev: value / balance, side: stop < entry ? 'long' : 'short' };
  },
  riskReward: function (entry, stop, target) {
    var side = stop < entry ? 'long' : 'short', risk = Math.abs(entry - stop), reward = Math.abs(target - entry);
    var right = side === 'long' ? target > entry : target < entry;
    return { side: side, risk: risk, reward: reward, ratio: reward / risk, winRate: 100 / (1 + reward / risk), valid: right };
  },
};

/** Degrees turned per mouse count at sensitivity 1 (games with a confirmed fixed value). */
export const YAW = { cs2: 0.022, apex: 0.022, valorant: 0.07, ow2: 0.0066 };
const DEG = Math.PI / 180;
export const gaming = {
  YAW: YAW,
  convertSens: function (sens, from, to) { return sens * YAW[from] / YAW[to]; },
  cm360: function (yaw, sens, dpi) { return 360 / (yaw * sens * dpi) * 2.54; },
  hFromV: function (v, aspect) { return 2 * Math.atan(Math.tan(v * DEG / 2) * aspect) / DEG; },
  vFromH: function (h, aspect) { return 2 * Math.atan(Math.tan(h * DEG / 2) / aspect) / DEG; },
  kd: function (k, d, a, target) {
    return { kd: d > 0 ? k / d : k, kda: d > 0 ? (k + a) / d : k + a, need: Math.max(0, Math.ceil(target * Math.max(d, 1) - k - 1e-9)) };
  },
  winRate: function (w, l, targetPct) {
    var g = w + l, t = targetPct / 100;
    return { rate: g ? w / g * 100 : NaN, games: g, need: t >= 1 ? Infinity : Math.max(0, Math.ceil((t * g - w) / (1 - t) - 1e-9)) };
  },
  gacha: function (ratePct, pulls, pity) {
    var p = ratePct / 100, q = 1 - p;
    var chance = pity > 0 && pulls >= pity ? 1 : 1 - Math.pow(q, pulls);
    var cap = pity > 0 ? pity : Infinity, expected;
    if (cap === Infinity) expected = 1 / p;
    else { expected = 0; for (var k = 1; k <= cap; k++) expected += Math.pow(q, k - 1); }   // E[pulls] with a guarantee at the pity pull
    var need = function (c) { var n = p >= 1 ? 1 : Math.ceil(Math.log(1 - c) / Math.log(q) - 1e-9); return Math.min(n, cap); };
    return { chance: chance * 100, expected: expected, p50: need(0.5), p90: need(0.9) };
  },
  p2e: function (tokens, price, cost, upfront) {
    var day = tokens * price - cost;
    return { day: day, month: day * 30, be: day > 0 ? Math.ceil(upfront / day) : Infinity };
  },
  shuffle: function (arr, rnd) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  },
  teams: function (names, mode, n, rnd) {
    var k = mode === 'size' ? Math.ceil(names.length / n) : Math.min(n, names.length), out = [];
    for (var i = 0; i < k; i++) out.push([]);
    gaming.shuffle(names, rnd).forEach(function (x, i) { out[i % k].push(x); });
    return out;
  },
  // Circle method. Returns rounds of [home, away] pairs; null = rest.
  roundRobin: function (names, legs) {
    var t = names.slice(); if (t.length % 2) t.push(null);
    var m = t.length, rounds = [];
    for (var r = 0; r < m - 1; r++) {
      var games = [];
      for (var i = 0; i < m / 2; i++) {
        var a = t[i], b = t[m - 1 - i];
        games.push(i === 0 && r % 2 ? [b, a] : [a, b]);
      }
      rounds.push(games);
      t.splice(1, 0, t.pop());
    }
    if (legs === 2) rounds = rounds.concat(rounds.map(function (g) { return g.map(function (x) { return [x[1], x[0]]; }); }));
    return rounds;
  },
  seedOrder: function (size) {
    var o = [1];
    while (o.length < size) { var n = o.length * 2, next = []; o.forEach(function (s) { next.push(s, n + 1 - s); }); o = next; }
    return o;
  },
  // Bracket: participants are names or references {w: id} / {l: id}; null = bye.
  bracket: function (names, type) {
    var n = names.length, size = 2; while (size < n) size *= 2;
    var id = 0, rounds = [], lower = [];
    var slots = gaming.seedOrder(size).map(function (s) { return s <= n ? names[s - 1] : null; });
    var resolve = function (m) { return m.a === null ? m.b : m.b === null ? m.a : { w: m.id }; };
    var loserOf = function (m) { return m.a === null || m.b === null ? null : { l: m.id }; };
    var cur = [];
    for (var i = 0; i < size; i += 2) cur.push({ id: ++id, a: slots[i], b: slots[i + 1] });
    rounds.push(cur);
    while (cur.length > 1) {
      var next = [];
      for (var j = 0; j < cur.length; j += 2) next.push({ id: ++id, a: resolve(cur[j]), b: resolve(cur[j + 1]) });
      rounds.push(next); cur = next;
    }
    var res = { size: size, upper: rounds };
    if (type !== 'double' || size < 4) return res;
    var lid = 0, lres = function (m) { return m.a === null ? m.b : m.b === null ? m.a : { w: 'L' + m.lid }; };
    var feed = rounds[0].map(loserOf), lr = [];
    for (var k = 0; k < feed.length; k += 2) lr.push({ lid: ++lid, a: feed[k], b: feed[k + 1] });
    lower.push(lr);
    for (var r = 1; r < rounds.length; r++) {
      var drop = rounds[r].map(loserOf), mixed = [];
      lr.forEach(function (m, i) { mixed.push({ lid: ++lid, a: lres(m), b: drop[i] }); });
      lower.push(mixed); lr = mixed;
      if (lr.length > 1) {
        var paired = [];
        for (var q = 0; q < lr.length; q += 2) paired.push({ lid: ++lid, a: lres(lr[q]), b: lres(lr[q + 1]) });
        lower.push(paired); lr = paired;
      }
    }
    res.lower = lower;
    res.final = { a: resolve(rounds[rounds.length - 1][0]), b: lres(lr[0]) };
    return res;
  },
};

export const odds = {
  fromAmerican: function (a) { return a > 0 ? 1 + a / 100 : a < 0 ? 1 + 100 / -a : NaN; },
  toAmerican: function (d) { return d >= 2 ? (d - 1) * 100 : -100 / (d - 1); },
  fromFraction: function (s) {
    var m = String(s).trim().match(/^(\d+(?:\.\d+)?)\s*[\/:-]\s*(\d+(?:\.\d+)?)$/);
    return m && +m[2] > 0 ? 1 + m[1] / m[2] : NaN;
  },
  toFraction: function (d) { // best fraction for d − 1 with denominator ≤ 100 (continued fractions)
    var x = d - 1, h0 = 0, h1 = 1, k0 = 1, k1 = 0, v = x;
    for (var i = 0; i < 20; i++) {
      var a = Math.floor(v), h2 = a * h1 + h0, k2 = a * k1 + k0;
      if (k2 > 100) break;
      h0 = h1; h1 = h2; k0 = k1; k1 = k2;
      if (Math.abs(v - a) < 1e-9) break;
      v = 1 / (v - a);
    }
    return h1 + '/' + k1;
  },
};

export default { finance, gaming, odds, YAW };
