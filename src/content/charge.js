// From Hassam Ali's presentation
import { BreakEven } from '../components/Toys.jsx'

export default {
  idea: {
    label: 'The idea',
    title: 'E-bikes are here. Places to charge them are not.',
    lead: 'Many riders have no safe place to charge outside home. A solar station gives them one, even during load-shedding.',
    photo: 'charge-plug',
    alt: 'A yellow electric scooter and a red electric motorcycle at a charging point',
    blocks: [
      {
        kind: 'photo', title: 'The problem riders face',
        list: ['More people ride electric bikes each year', 'Few safe places to charge away from home', 'Electricity is costly', 'Load-shedding interrupts charging'],
        photo: 'charge-scooters', alt: 'A row of new electric scooters in a showroom',
      },
      {
        kind: 'photo', title: 'The idea: charge from the sun', tone: 'mist', flip: true,
        body: ['A public station with charging bays under solar panels. Riders pay a small fee for each charge.', 'It belongs where bikes already stop: markets, campus areas, shops and busy roads.'],
        photo: 'charge-canopy', alt: 'Electric scooters parked under small solar canopies at a charging station', cap: 'A solar scooter station in India, similar in idea to ours',
      },
      {
        kind: 'defs', title: 'Who will use it',
        items: [
          ['Delivery riders', 'Need quick top-ups during work.'],
          ['Students', 'Charge while they are in class.'],
          ['Daily commuters', 'Have no charging point at work.'],
          ['Shop owners', 'Host a station to attract riders.'],
        ],
      },
      {
        kind: 'table', title: 'Why this and not something else', tone: 'mist',
        head: ['Option', 'Why we did or did not choose it'],
        rows: [['Grid-only charging point', 'Stops working in load-shedding'], ['Large solar plant', 'Too costly for a first project'], ['Small solar station', 'Chosen. It works through power cuts and can start with five bays']],
      },
      {
        kind: 'defs', title: 'Why now, and what is still unknown',
        items: [
          ['The trends', 'Rising fuel prices, growing e-bike use and interest in solar energy.'],
          ['Why Hassam', 'As a computer science student, he can build the records, payments, feedback form and monitoring.'],
          ['Still to confirm', 'How many riders need public charging, and what price they will accept.'],
        ],
      },
    ],
  },

  feasibility: {
    label: 'Feasibility',
    title: 'Score 3.0 out of 5: test one station first',
    lead: 'The need is real. The high setup cost means it has to be proven with a single station before growing.',
    photo: 'charge-carport',
    alt: 'Cars parked under a large solar canopy',
    blocks: [
      {
        kind: 'score', title: 'The scorecard', total: '3.0',
        items: [
          ['Product or service', 4, 'Useful, and the need is growing'],
          ['Market', 3, 'Needs a survey and a pilot'],
          ['Organisation', 3, 'Needs a technician and a partner'],
          ['Financial', 2, 'High setup cost for a student'],
        ],
      },
      {
        kind: 'table', title: 'Four tests before we build more', tone: 'mist',
        head: ['Step', 'What we do', 'We continue if'],
        rows: [
          ['1', 'Survey 50 e-bike riders', '25 need public charging'],
          ['2', 'Ask what price is fair', 'A clear majority accepts it'],
          ['3', 'Talk to 5 to 10 site owners', 'One location agrees to a trial'],
          ['4', 'Run a short pilot', '7 or more paid charges a day'],
        ],
      },
      {
        kind: 'costs', title: 'Setup cost: Rs 600,000',
        intro: 'An estimate for one station with five bays.',
        items: [
          ['4 kW solar panels and frame', 160000],
          ['Hybrid inverter and protection', 120000],
          ['Battery storage', 100000],
          ['Installation and other costs', 90000, 'Includes signboard, transport and contingency'],
          ['Shed and stand', 80000],
          ['Five metered bays and wiring', 50000],
        ],
      },
      {
        kind: 'custom', title: 'What one station earns', tone: 'mist', C: BreakEven,
        props: {
          label: 'Paid charges per day', unit: 'charges a day', fixed: 25000, per: 3900, min: 0, max: 20, start: 10,
          note: 'Rs 150 a charge over 26 days, so each daily charge is worth Rs 3,900 a month. Before tax and equipment replacement, and it does not recover the setup cost.',
        },
      },
      {
        kind: 'list', title: 'Who runs it',
        items: ['A qualified solar technician designs and installs the station', 'One person does the daily checks and records each charge', 'The site owner gives written permission first'],
      },
    ],
  },

  plan: {
    label: 'Business plan',
    title: 'One station, then decide',
    lead: 'Affordable, convenient e-bike charging from solar energy. It starts with five bays in Uthal.',
    photo: 'charge-row',
    alt: 'A row of red electric scooters parked at a rental point outside a shop',
    blocks: [
      {
        kind: 'defs', title: 'The offer',
        items: [
          ['Mission', 'Affordable, convenient e-bike charging using solar energy.'],
          ['Product', 'A five-bay public solar station. The first location is Uthal.'],
          ['Price', 'A trial price of Rs 150 per charge, reviewed after feedback.'],
          ['Promotion', 'Posters, signboards, rider groups and social media.'],
        ],
      },
      {
        kind: 'years', title: 'Three-year projection', tone: 'mist', profitLabel: 'Surplus',
        revenue: [312000, 936000, 1404000], profit: [112000, 336000, 504000],
        notes: ['One active station.', 'Two active stations.', 'Three active stations.'],
        note: 'Targets, not guaranteed results. Year 1 equals eight months at the planned 10 charges a day.',
      },
      {
        kind: 'timeline', title: 'The first five months',
        items: [
          ['Weeks 1 to 4', 'Prepare', 'Run the survey, collect quotations and confirm the location.'],
          ['Month 2', 'Build', 'Install and test the station.'],
          ['Months 3 to 4', 'Pilot', 'Open to riders and record every charge.', '7 or more paid charges a day'],
          ['Month 5', 'Decide', 'Review the results and choose whether to open a second station.'],
        ],
      },
      {
        kind: 'risks', title: 'Risks and responses', tone: 'mist',
        items: [
          ['Low sunlight', 'Battery storage and grid backup.'],
          ['Few riders', 'A better location and rider feedback.'],
          ['Theft or damage', 'A strong shed on a secure site.'],
          ['Fire', 'Certified equipment, a fire extinguisher and professional installation.'],
        ],
      },
      {
        kind: 'photo', title: 'Keeping it running', flip: true,
        list: ['A bay check and charge record every day', 'A feedback review every week', 'A technician visit every month'],
        photo: 'care-inverter', alt: 'A technician checking an inverter display',
      },
      {
        kind: 'text', title: 'Paying for it', tone: 'mist',
        body: ['The Rs 600,000 would come from savings, family or a partner. There will be no loan before the pilot is tested, and starting with one station limits what we could lose.'],
      },
    ],
  },
}
