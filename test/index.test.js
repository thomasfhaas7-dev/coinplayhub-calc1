import { test } from 'node:test';
import assert from 'node:assert/strict';
import { finance, gaming, odds, YAW } from '../src/index.js';

const near = (a, b, eps = 1e-6) => assert.ok(Math.abs(a - b) < eps, `${a} is not close to ${b}`);

test('APR to APY and back', () => {
  near(finance.aprToApy(10, 365), 10.515578, 1e-5);
  near(finance.aprToApy(12, 12), 12.682503, 1e-5);
  near(finance.apyToApr(finance.aprToApy(8, 365), 365), 8);
  near(finance.aprToApy(5, 0), 5); // no compounding
});

test('staking', () => {
  const x = finance.stake(1000, 5, 'apy', 0, 365);
  near(x.final, 1050); near(x.earned, 50); near(x.apy, 5);
  near(finance.stake(1000, 10, 'apr', 365, 365).apy, 10.515578, 1e-5);
});

test('dollar-cost averaging', () => {
  const x = finance.dca(100, 0, [30000, 42000, 51000], 51000);
  assert.equal(x.buys, 3);
  near(x.invested, 300);
  near(x.avg, 39087.59, 0.01);
  near(x.roi, 30.48, 0.01);
});

test('profit with fees', () => {
  const x = finance.profit(1000, 40000, 65000, 0, 0);
  near(x.profit, 625); near(x.roi, 62.5);
  near(finance.profit(1000, 40000, 65000, 0.1, 0.1).back, 1621.751625, 1e-6);
});

test('Kelly criterion', () => {
  const x = finance.kelly(2.2, 50, 1000, 1);
  near(x.full, 8.333333, 1e-5); near(x.stake, 83.333333, 1e-5); near(x.edge, 10);
  assert.equal(finance.kelly(1.5, 50, 1000, 1).stake, 0); // no edge, no bet
});

test('parlay and wagering', () => {
  const p = finance.parlay([1.8, 2.1, 1.5], 10);
  near(p.odds, 5.67); near(p.ret, 56.7);
  assert.equal(finance.wagering(100, 0, 35, false, 100, 5).turnover, 3500);
  assert.equal(finance.wagering(100, 100, 35, true, 100, 5).bets, 1400);
});

test('liquidation, break-even, impermanent loss', () => {
  near(finance.liquidation('long', 100, 10, 0.5).liq, 90.5);
  near(finance.liquidation('short', 100, 10, 0.5).liq, 109.5);
  near(finance.breakEven(100, 0.1, 0.1, 0).be, 100.2003004, 1e-6);
  near(finance.il(100, 0, 1000).il, -5.719096, 1e-5); // one asset doubles: about -5.72%
});

test('exact decimal shift for wei/gwei/ether', () => {
  assert.equal(finance.shiftDec('21000', 9), '21000000000000');
  assert.equal(finance.shiftDec('0.05', 18), '50000000000000000');
  assert.equal(finance.shiftDec('1', -18), '0.000000000000000001');
  assert.equal(finance.shiftDec('abc', 9), null);
});

test('odds conversions', () => {
  near(odds.fromAmerican(150), 2.5); near(odds.fromAmerican(-200), 1.5);
  near(odds.toAmerican(2.5), 150); near(odds.toAmerican(1.5), -200);
  near(odds.fromFraction('6/4'), 2.5);
  assert.equal(odds.toFraction(2.5), '3/2');
  assert.ok(Number.isNaN(odds.fromFraction('nope')));
});

test('sensitivity and cm/360', () => {
  assert.equal(YAW.cs2, 0.022); assert.equal(YAW.valorant, 0.07);
  near(gaming.convertSens(1.2, 'cs2', 'valorant'), 0.377142857, 1e-8);
  near(gaming.cm360(YAW.cs2, 1.2, 800), 43.295454, 1e-5);
  near(gaming.hFromV(gaming.vFromH(90, 16 / 9), 16 / 9), 90);
});

test('K/D, win rate, gacha', () => {
  const k = gaming.kd(25, 10, 5, 3);
  near(k.kd, 2.5); near(k.kda, 3); assert.equal(k.need, 5);
  const w = gaming.winRate(30, 20, 70);
  near(w.rate, 60); assert.equal(w.need, 17);
  const g = gaming.gacha(0.6, 90, 90);
  near(g.chance, 100); assert.equal(g.p50, 90);
});

test('teams and round robin', () => {
  let s = 1; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const t = gaming.teams(['a', 'b', 'c', 'd', 'e'], 'count', 2, rnd);
  assert.equal(t.length, 2); assert.equal(t.flat().length, 5);
  const rr = gaming.roundRobin(['a', 'b', 'c', 'd'], 1);
  assert.equal(rr.length, 3); assert.equal(rr.flat().length, 6);
  assert.deepEqual(gaming.seedOrder(8), [1, 8, 4, 5, 2, 7, 3, 6]);
});
