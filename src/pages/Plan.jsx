import { useState } from 'react'
import { Link } from 'react-router-dom'
import { YearChart } from '../components/Charts.jsx'
import { byId, services } from '../data.js'

const glance = [
  ['install', 'Homes, shops, schools and farms', 'Margin on projects, turbine servicing', '6,000,000', 'Near break-even in year 2'],
  ['care', 'Homes and shops that already have solar', 'Visits, monthly and quarterly plans', '320,000', 'About 60 visits a month'],
  ['charge', 'Delivery riders, students, commuters', 'Rs 150 per charge', '600,000', '7 charges a day, running costs only'],
  ['connect', 'EV owners, stations, workshops', 'Listings, subscriptions, commissions', 'To be costed', 'Needs a pilot first'],
]

const money = [
  ['install', '22.95M', '49.35M', '79.56M', '−3.16M', '1.07M', '6.23M'],
  ['care', '2.52M', '5.88M', '10.08M', '0.42M', '1.58M', '3.08M'],
  ['charge', '0.31M', '0.94M', '1.40M', '0.11M', '0.34M', '0.50M'],
]

const series = {
  install: { revenue: [22950000, 49350000, 79560000], profit: [-3157500, 1072500, 6234000], profitLabel: 'Profit before finance costs and depreciation' },
  care: { revenue: [2520000, 5880000, 10080000], profit: [420000, 1580000, 3080000] },
  charge: { revenue: [312000, 936000, 1404000], profit: [112000, 336000, 504000] },
}

const phases = [
  ['Months 1 to 3', 'Panel care', 'Lowest cost to start. Two neighbourhoods, one team, a target of 60 visits a month.'],
  ['Months 2 to 5', 'One solar station', 'Survey 50 riders, agree a site, install, then run a two-month pilot.'],
  ['Months 4 to 12', 'Installation', 'Take on paid pilot jobs with customer deposits. Care customers are the first leads.'],
  ['After the pilots', 'EV Connect', 'Launch in one area with verified stations, then add mobile charging and technicians.'],
]

const risks = [
  ['Too few customers at launch', 'Start with the cheapest service and test each one before spending more.'],
  ['Roof and electrical accidents', 'Harnesses, trained staff, and qualified people for all electrical and high-voltage work.'],
  ['Equipment prices change', 'Three supplier quotations, and customer deposits before we order.'],
  ['Cloudy days at the station', 'Battery storage with grid backup.'],
  ['Wrong station details on EV Connect', 'Show when each listing was last updated and let drivers report errors.'],
  ['Wind that does not deliver', 'No turbine is quoted without a site assessment.'],
]

const toCheck = [
  'Survey 50 e-bike riders. We go ahead if 25 need public charging.',
  'Interview 40 to 60 homeowners and shop owners about installation and care.',
  'Confirm care prices in a field survey.',
  'Count registered EVs and working chargers in the launch city.',
  'Get written supplier quotations for all major equipment.',
]

export default function Plan() {
  const [shown, setShown] = useState('care')
  return (
    <>
      <section className="plan-head">
        <div className="wrap">
          <h1>The VoltSun business plan</h1>
          <p className="lede">
            People buy solar and electric vehicles, then struggle to find anyone to look
            after them. VoltSun covers the whole path: fit the system, keep it clean, sell
            solar power to e-bike riders, and guide EV drivers to a charge.
          </p>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2>The four services side by side</h2>
          <div className="table-wrap" tabIndex="0" role="region" aria-label="Services compared">
            <table className="wide">
              <thead>
                <tr>
                  <th scope="col">Service</th><th scope="col">Customers</th><th scope="col">How it earns</th>
                  <th scope="col" className="n">Start-up cost (Rs)</th><th scope="col">Break-even</th>
                </tr>
              </thead>
              <tbody>
                {glance.map(([id, ...c]) => (
                  <tr key={id}>
                    <th scope="row"><Link to={byId[id].path}>{byId[id].name}</Link><small>{byId[id].lead}</small></th>
                    <td>{c[0]}</td><td>{c[1]}</td><td className="n">{c[2]}</td><td>{c[3]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="band band-mist">
        <div className="wrap">
          <h2>Three-year projections</h2>
          <p className="intro">In rupees, from each member’s own plan. These are targets, not guaranteed results.</p>
          <div className="seg" role="group" aria-label="Service in the chart">
            {Object.keys(series).map((id) => (
              <button key={id} type="button" aria-pressed={shown === id} onClick={() => setShown(id)}>{byId[id].short}</button>
            ))}
          </div>
          <YearChart key={shown} {...series[shown]} />
          <h3 className="table-title">Each service, year by year</h3>
          <div className="table-wrap" tabIndex="0" role="region" aria-label="Three-year projections">
            <table className="wide">
              <thead>
                <tr>
                  <td rowSpan="2" />
                  <th scope="colgroup" colSpan="3" className="grp">Revenue</th>
                  <th scope="colgroup" colSpan="3" className="grp">Profit before tax</th>
                </tr>
                <tr>{[1, 2, 3, 1, 2, 3].map((y, i) => <th key={i} scope="col" className="n">Year {y}</th>)}</tr>
              </thead>
              <tbody>
                {money.map(([id, ...v]) => (
                  <tr key={id}>
                    <th scope="row">{byId[id].name}</th>
                    {v.map((x, i) => <td key={i} className={x.startsWith('−') ? 'n neg' : 'n'}>{x}</td>)}
                  </tr>
                ))}
                <tr><th scope="row">{byId.connect.name}</th><td colSpan="6">No forecast yet. A pilot has to show real demand first.</td></tr>
              </tbody>
            </table>
          </div>
          <p className="src">
            We do not add these together. The installation plan was written with its own
            maintenance income, which overlaps with Panel Care now that we are one group.
            Installation profit is before finance costs and depreciation. The station
            figures leave out equipment replacement.
          </p>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2>What we launch, in order</h2>
          <ol className="phases">
            {phases.map(([w, t, d]) => <li key={t}><span>{w}</span><h3>{t}</h3><p>{d}</p></li>)}
          </ol>
        </div>
      </section>

      <section className="band band-mist">
        <div className="wrap split">
          <div>
            <h2>Risks and what we do about them</h2>
            <dl className="risks">
              {risks.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}
            </dl>
          </div>
          <div>
            <h2>What we still have to prove</h2>
            <ul className="plain">{toCheck.map((t) => <li key={t}>{t}</li>)}</ul>
            <h3>Market sources</h3>
            <ul className="plain src-list">
              <li>Ember, Global Electricity Review 2025</li>
              <li>Payne Institute (2025), citing NEPRA data</li>
              <li>Ullah et al. (2019), Renewable Energy</li>
              <li>Mastoor Energy market guide, November 2026</li>
              <li>WindTurbine.pk price guide, July 2026</li>
              <li>Pakistan Meteorological Department, Karachi wind study</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2>Read each plan in full</h2>
          <ul className="handoffs">
            {services.map((s) => (
              <li key={s.id}>
                <h3>{s.name}</h3>
                <p>{s.venture}, led by {s.lead}</p>
                <p className="links">{s.pages.map(([slug, label]) => <Link key={slug} to={`${s.path}/${slug}`}>{label}</Link>)}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  )
}
