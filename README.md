# coinplayhub-calc

Crypto, betting and gaming maths in one small JavaScript module with no dependencies. These are the formulas behind the free calculators at **[CoinPlayHub](https://coinplayhub.bet/)**. Each function below links to the live calculator that uses it, so you can check a result in the browser.

**Live demo:** https://thomasfhaas7-dev.github.io/coinplayhub-calc1/

- APR ↔ APY, staking, compound interest, DCA, profit, break-even, impermanent loss, liquidation price, position size
- Betting odds conversion, Kelly criterion, parlays, bonus wagering and EV, RTP
- Mouse sensitivity between games, cm/360, FOV, K/D, win rate, gacha odds, team and bracket generators

## Install

```bash
npm install github:thomasfhaas7-dev/coinplayhub-calc1
```

Or copy `src/index.js` into your project: it is a single ES module.

## Use

```js
import { finance, odds, gaming, YAW } from 'coinplayhub-calc';

finance.aprToApy(10, 365);                 // 10.5156… (% APY from 10% APR compounded daily)
finance.dca(100, 0, [30000, 42000, 51000], 51000).avg; // 39087.59…
finance.kelly(2.2, 50, 1000, 0.5).stake;   // 41.67 (half Kelly)
odds.toFraction(2.5);                      // "3/2"
odds.fromAmerican(-200);                   // 1.5
gaming.convertSens(1.2, 'cs2', 'valorant'); // 0.3771…
gaming.cm360(YAW.cs2, 1.2, 800);           // 43.30 cm
```

Percentages are passed and returned as numbers like `5` for 5%.

## Functions

| Function | What it does | Live calculator |
|---|---|---|
| `finance.aprToApy(aprPct, n) / apyToApr(apyPct, n)` | APR ↔ APY with n compounding periods a year | [APR to APY Converter](https://coinplayhub.bet/tools/apr-apy-converter/) |
| `finance.stake(P, ratePct, type, n, days)` | Staking or savings return for APR/APY and any period | [Staking APY Calculator](https://coinplayhub.bet/tools/staking-apy-calculator/) |
| `finance.compound(start, topup, ratePct, n, years)` | Compound interest with monthly top-ups | [Compound Interest Calculator](https://coinplayhub.bet/tools/compound-interest-calculator/) |
| `finance.dca(amount, feePct, prices, current)` | Dollar-cost averaging: coins, average price, P/L | [DCA Calculator](https://coinplayhub.bet/tools/dca-calculator/) |
| `finance.profit(invest, buy, sell, buyFeePct, sellFeePct)` | Crypto profit and ROI after fees | [Crypto Profit Calculator](https://coinplayhub.bet/tools/crypto-profit-calculator/) |
| `finance.breakEven(buy, buyFeePct, sellFeePct, targetPct)` | Break-even price after fees | [Break-Even Calculator](https://coinplayhub.bet/tools/break-even-calculator/) |
| `finance.avgCost(coins, avg, add, price, feePct)` | New average cost after buying more | [Average Cost Calculator](https://coinplayhub.bet/tools/average-cost-calculator/) |
| `finance.il(aPct, bPct, deposit)` | Impermanent loss in a 50/50 pool | [Impermanent Loss Calculator](https://coinplayhub.bet/tools/impermanent-loss-calculator/) |
| `finance.liquidation(side, entry, lev, mmPct)` | Liquidation price for leveraged longs and shorts | [Liquidation Price Calculator](https://coinplayhub.bet/tools/liquidation-price-calculator/) |
| `finance.positionSize(balance, riskPct, entry, stop)` | Position size from account risk | [Position Size Calculator](https://coinplayhub.bet/tools/position-size-calculator/) |
| `finance.riskReward(entry, stop, target)` | Risk/reward ratio and break-even win rate | [Risk/Reward Calculator](https://coinplayhub.bet/tools/risk-reward-calculator/) |
| `finance.mining(o)` | Bitcoin mining revenue, power cost and profit | [Mining Profitability Calculator](https://coinplayhub.bet/tools/mining-profitability/) |
| `finance.tax(proceeds, cost, fees, allowance, ratePct)` | Simple capital gains tax estimate | [Crypto Tax Estimator](https://coinplayhub.bet/tools/tax-estimator/) |
| `finance.shiftDec(str, k)` | Exact decimal shift for wei, gwei and ether | [ETH Unit Converter](https://coinplayhub.bet/tools/eth-unit-converter/) |
| `finance.kelly(decOdds, winPct, bankroll, fraction)` | Kelly criterion stake | [Kelly Criterion Calculator](https://coinplayhub.bet/tools/kelly-criterion/) |
| `finance.parlay(legs, stake)` | Parlay / accumulator odds and return | [Parlay Calculator](https://coinplayhub.bet/tools/parlay-calculator/) |
| `finance.wagering(bonus, deposit, mult, appliesBoth, contribPct, avgBet)` | Bonus wagering turnover and number of bets | [Wagering Calculator](https://coinplayhub.bet/tools/wagering-calculator/) |
| `finance.bonusEv(bonus, deposit, mult, appliesBoth, edgePct)` | Expected value of a bonus | [Bonus EV Calculator](https://coinplayhub.bet/tools/bonus-ev-calculator/) |
| `finance.rtp(rtpPct, stake, bets)` | House edge and expected loss from RTP | [RTP & House Edge Calculator](https://coinplayhub.bet/tools/rtp-house-edge/) |
| `odds.fromAmerican / toAmerican / fromFraction / toFraction` | Decimal, fractional and American odds | [Odds Converter](https://coinplayhub.bet/tools/odds-converter/) |
| `gaming.convertSens(sens, from, to)` | Mouse sensitivity between CS2, Apex, Valorant, Overwatch 2 | [Sensitivity Converter](https://coinplayhub.bet/tools/sensitivity-converter/) |
| `gaming.cm360(yaw, sens, dpi)` | Centimetres per 360° turn | [cm/360 Calculator](https://coinplayhub.bet/tools/cm-360-calculator/) |
| `gaming.hFromV / vFromH(fov, aspect)` | Horizontal ↔ vertical field of view | [FOV Converter](https://coinplayhub.bet/tools/fov-converter/) |
| `gaming.kd(k, d, a, target)` | K/D, KDA and kills needed for a target | [K/D Ratio Calculator](https://coinplayhub.bet/tools/kd-ratio-calculator/) |
| `gaming.winRate(w, l, targetPct)` | Win rate and wins needed for a target | [Win Rate Calculator](https://coinplayhub.bet/tools/win-rate-calculator/) |
| `gaming.gacha(ratePct, pulls, pity)` | Gacha pull probability with pity | [Gacha Probability Calculator](https://coinplayhub.bet/tools/gacha-probability-calculator/) |
| `gaming.p2e(tokens, price, cost, upfront)` | Play-to-earn daily profit and break-even days | [Play-to-Earn Calculator](https://coinplayhub.bet/tools/play-to-earn-calculator/) |
| `gaming.teams(names, mode, n, rnd)` | Random balanced teams | [Random Team Generator](https://coinplayhub.bet/tools/random-team-generator/) |
| `gaming.roundRobin(names, legs)` | Round-robin schedule (circle method) | [Round Robin Generator](https://coinplayhub.bet/tools/round-robin-generator/) |
| `gaming.bracket(names, type)` | Single or double elimination bracket | [Tournament Bracket Generator](https://coinplayhub.bet/tools/tournament-bracket-generator/) |

## Live price conversion

Converting crypto to money needs live prices, so it is not in this package. The [crypto converter](https://coinplayhub.bet/tools/crypto-converter/), [sats converter](https://coinplayhub.bet/tools/sats-converter/), [Bitcoin to GBP](https://coinplayhub.bet/tools/bitcoin-to-gbp/) and [Bitcoin to AUD](https://coinplayhub.bet/tools/bitcoin-to-aud/) pages do it with CoinGecko prices.

## Guides that explain the maths

- [APR vs APY in crypto](https://coinplayhub.bet/learn/investing/apr-vs-apy/)
- [Dollar-cost averaging (DCA) explained](https://coinplayhub.bet/learn/investing/dollar-cost-averaging-crypto/)
- [How to calculate crypto profit and loss](https://coinplayhub.bet/learn/investing/calculate-crypto-profit/)

## Tests

```bash
npm test
```

Uses Node's built-in test runner (Node 18+).

## Disclaimer

Results are estimates for education. They are not financial, tax or betting advice.

## Licence

MIT. See [LICENSE](LICENSE). Made by [CoinPlayHub](https://coinplayhub.bet/).
