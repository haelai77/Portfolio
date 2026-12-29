/** PennyPinch's write-up: how it forecasts, how the two forecasts compare, how it syncs, and what visitors get. The facts
 *  come from the PennyPinchForecast repo. The scores are its backtest's, as percentages so they give away no amounts. */

import ForecastExample from './ForecastExample'
import PaymentStreams from './PaymentStreams'
import '@components/ProjectStories/Formula.css'
import './WriteUp.css'

/** Mean absolute error against the naive forecast's: on every start date, then on those with complete data. */
const SCORES = [
  ['Rules engine', '10% lower', '29% lower'],
  ['Chronos-2', '1% higher', '25% lower'],
  ['TimesFM 3', '4% lower', '7% lower'],
]

const WriteUp = () => (
  <>
    <section className="section">
      <h2 className="section-title">Detecting recurring payments</h2>
      <p className="prose">
        The rules engine forecasts from recurring payments such as pay, rent and subscriptions, which it detects from the
        transaction history. Transactions are grouped into streams by direction and normalised description: numbers, punctuation
        and month names are removed, so “RENT JAN 123” and “Rent Feb 456” fall in the same stream.
      </p>
      <p className="prose">
        Each stream is classified on its latest eight payments. It is monthly if there is one payment per calendar month
        within the same seven-day window, with one missed month allowed. Otherwise it is periodic if the median gap is 7 to
        120 days, or about a year, and at least 70% of the gaps are within 10% of that median, or one day if that is larger.
      </p>
      <figure className="writeup__figure">
        <PaymentStreams />
        <figcaption>
          Example with made-up payments, classified by the real code. Filled dots are past payments and rings are projected
          ones. The forecast is made on 31 October. Only four of the café’s seven gaps (57%) are close to its median of 21
          days, so it is rejected. Pay is due on Saturday 28 November and is moved to the Friday, as UK employers usually pay
          early.
        </figcaption>
      </figure>
      <p className="prose">
        Direct debits and other bills need three payments to qualify, or two if yearly. Other transactions need four, which
        reduces false positives from evenly spaced card purchases. A stream is treated as cancelled once its last payment is
        more than 1.25 periods old.
      </p>
    </section>

    <section className="section">
      <h2 className="section-title">Building the forecast</h2>
      <p className="prose">
        The predicted balance <i>B</i> on day <i>h</i> is the current balance, plus an everyday rate <i>e</i> for each day, plus
        the recurring payments <i>p</i> scheduled up to then:
      </p>
      <math display="block" className="formula">
        <msub><mi>B</mi><mi>h</mi></msub><mo>=</mo>
        <msub><mi>B</mi><mn>0</mn></msub><mo>+</mo>
        <mi>h</mi><mi>e</mi><mo>+</mo>
        <munderover><mo>∑</mo><mrow><mi>d</mi><mo>=</mo><mn>1</mn></mrow><mi>h</mi></munderover>
        <msub><mi>p</mi><mi>d</mi></msub>
      </math>
      <p className="prose">
        Each recurring amount is the median of the stream’s last three payments. The everyday rate covers all other
        transactions: the median of the last twelve 30-day totals, divided by 30. Using 30-day totals keeps flows that occur
        about once a month at their usual size, and the median is robust to a single unusual month. The previous version used
        a clipped daily mean, which discarded those monthly inflows and biased the forecast downwards.
      </p>
      <figure className="writeup__figure">
        <ForecastExample />
        <figcaption>
          The same made-up payments, with made-up everyday spending, run through the real code. The shaded area is the 80%
          range. The lowest predicted balance is £161, on the day before payday, but the range there extends below zero.
        </figcaption>
      </figure>
      <p className="prose">
        The 80% range is empirical. The engine replays its own forecast from weekly start dates in the past, records the error
        at each number of days ahead, and takes the 10th and 90th percentiles. It needs at least 26 past forecasts. In
        backtesting on the 2026 dates, the range contained the actual balance 82% of the time.
      </p>
    </section>

    <section className="section">
      <h2 className="section-title">Comparison with Chronos-2</h2>
      <p className="prose">
        Chronos-2 is Amazon’s pretrained time series model. I run it zero-shot, meaning without training it on my data. Its
        inputs are the last 512 days of the total balance and three covariates, which are extra series that help explain the
        balance: the recurring payments, a payday flag and the day of the month. The covariates are also supplied for the 30
        days ahead, using the rules engine’s schedule. The model outputs 21 quantiles per day, of which the chart shows the
        median and the 10th to 90th percentiles.
      </p>
      <p className="prose">
        TimesFM 3, Google’s pretrained time series model, is included as a second benchmark. It was also run zero-shot, on the
        last 1,024 days of the total balance with no covariates, and is not used by the app.
      </p>
      <p className="prose">
        I compared the methods with a rolling backtest: a 30-day forecast from every week since mid-2022, using only the data
        available at that point. The metric is mean absolute error, relative to a naive forecast in which the balance stays
        constant.
      </p>
      <table className="writeup__scores">
        <thead>
          <tr>
            <th scope="col">Error relative to naive</th>
            <th scope="col">All 228 start dates</th>
            <th scope="col">44 start dates in 2026</th>
          </tr>
        </thead>
        <tbody>
          {SCORES.map(([method, all, recent]) => (
            <tr key={method}>
              <th scope="row">{method}</th>
              <td>{all}</td>
              <td>{recent}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="prose">
        The 2026 dates are more reliable, because one account’s history is incomplete before then. The rules engine had the
        lowest error on both sets, so it provides the headline figure and Chronos-2 is shown for comparison. Averaging the two
        gave an error 31% below naive in 2026, against 29% for the rules alone. I did not adopt it, because a difference that
        small over about 10 independent months is weak evidence of an improvement.
      </p>
      <p className="prose">
        Chronos-2 runs on the server’s CPU with ONNX Runtime, which adds about 550 MB to the image instead of 1.3 GB for
        PyTorch. An 8-bit quantised version was less accurate, so I kept 32-bit weights. Forecasts are computed after each
        sync and cached, so page loads do not run the model.
      </p>
    </section>

    <section className="section">
      <h2 className="section-title">Idempotent syncing</h2>
      <p className="prose">
        Syncing is idempotent: repeating a sync leaves the same data, so transactions are never counted twice. Banks can book
        transactions late, so each sync re-reads from seven days before the newest booked one. Booked transactions are
        upserted on account and bank transaction ID, which updates an existing row instead of inserting a duplicate.
      </p>
      <p className="prose">
        Pending transactions can be given a new ID when they are booked, so an upsert would store both versions. Each sync
        therefore deletes an account’s pending rows and inserts the bank’s current list. The forecast uses booked transactions
        only.
      </p>
      <p className="prose">
        All data for a bank is fetched before anything is written, then committed in a single database transaction, so a
        failure leaves no partial update. Banks only share 90 days of history without a fresh login. If the last sync is too
        old for that window to cover the gap, the sync stops and asks me to reconnect instead of leaving transactions missing.
      </p>
    </section>

    <section className="section">
      <h2 className="section-title">Public preview</h2>
      <p className="prose">
        Visitors see the shape of my forecast without its amounts. This is enforced on the server, since values that are only
        blurred in the browser can still be read from the response. The public endpoint rescales both forecasts, their ranges
        and the last 60 days of history to a shared scale from 0 to 1. Recurring payments are sent as a number of days ahead,
        so their timing is visible but their payees and amounts are not. Each account is sent as its bank, type and percentage
        share of the total. The page fills in placeholder names and amounts, and blurs the amounts.
      </p>
    </section>

    <section className="section">
      <h2 className="section-title">Limits</h2>
      <ul className="writeup__limits">
        <li>The backtest covers one person’s accounts, and the 44 overlapping windows in 2026 amount to about 10 independent months.</li>
        <li>The rules were selected on the same dates they are scored on, so their results may be optimistic.</li>
        <li>Paydays are adjusted for weekends but not for bank holidays, and one-off payments are not predicted.</li>
        <li>Investment gains are held constant over the forecast, as price movements are not modelled.</li>
      </ul>
    </section>
  </>
)

export default WriteUp
