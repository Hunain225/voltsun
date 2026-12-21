// From Hunain Naveed's presentation
import { BreakEven } from '../components/Toys.jsx'

export default {
  idea: {
    label: 'The idea',
    title: 'It started with dusty roofs next door',
    lead: 'People paid for solar, then watched it slowly give fewer units. Nobody was offering to look after it.',
    photo: 'care-roof',
    alt: 'A person brushing solar panels on a flat city roof',
    blocks: [
      {
        kind: 'defs', title: 'Where the idea came from',
        items: [
          ['What Hunain saw', 'Grey, dusty panels on neighbours’ roofs, and helpers sent up with buckets.'],
          ['What owners said', '“Our solar is not giving the same units as before.”'],
          ['What was changing', 'Rooftop solar has spread across Pakistan since 2023.'],
          ['What was missing', 'Installers sell systems but rarely offer regular maintenance.'],
        ],
      },
      {
        kind: 'photo', title: 'The problem on the roof', tone: 'mist',
        body: ['Dust cuts output by about 10% on a lightly soiled panel and 40% on a heavily soiled one. Most owners only notice when the bill goes up.'],
        list: ['Climbing the roof without safety gear', 'Hard brushes that scratch the glass', 'Loose wires nobody checks'],
        photo: 'care-brush', alt: 'A worker in a helmet and gloves cleaning a row of panels with a long soft brush',
        note: 'Soiling figures: Ullah et al. (2019), Renewable Energy, a study in Lahore.',
      },
      {
        kind: 'stats', title: 'Pakistan went solar, very fast', tone: 'ink',
        items: [
          [{ to: 17, post: ' GW' }, 'of panels imported in 2024 alone, double the year before', 'Ember, Global Electricity Review 2025'],
          [{ to: 7000, pre: '~', post: ' MW' }, 'of net-metered rooftop solar by June 2026, up from about 190 MW in 2020', 'ProPakistani, July 2026'],
          ['2026', 'Net billing replaces net metering, so each unit a home makes for itself matters more', 'NEPRA Prosumer Regulations 2026'],
        ],
      },
      {
        kind: 'stats', title: 'And very few people can look after it',
        items: [
          [{ to: 689 }, 'certified PV installers in Pakistan by early 2025'],
          [{ to: 143000, post: '+' }, 'installations in the eight months before that'],
        ],
        note: 'Source: Payne Institute (2025), citing NEPRA data. There is almost no organised maintenance service for small rooftop systems, and that is the gap we fill.',
      },
      {
        kind: 'steps', title: 'The answer: one message, clean panels, a report', tone: 'mist',
        items: [
          ['Book', 'Send the panel count and location on WhatsApp or the web form.'],
          ['Visit', 'A trained two-person team arrives with soft brushes, filtered water and harnesses.'],
          ['Clean and check', 'Panels are washed. Wiring, mounting and inverter are checked.'],
          ['Report', 'Before and after photos are sent, and the next visit reminder is set.'],
        ],
      },
    ],
  },

  feasibility: {
    label: 'Feasibility',
    title: 'Can a cleaning team pay for itself?',
    lead: 'Yes, on paper. It needs about Rs 320,000 to start and 2 to 3 visits a day to cover its costs.',
    photo: 'care-inverter',
    alt: 'A technician checking the display on a solar inverter',
    blocks: [
      {
        kind: 'defs', title: 'Four tests, four answers',
        items: [
          ['Do people want it? Yes', 'It saves effort, removes the roof risk, protects an expensive system and shows proof.'],
          ['Is the market there? Yes', 'Panels need cleaning for 20 to 25 years, and today’s competition is mostly informal.'],
          ['Can the team run it? Yes', 'Hunain builds the booking system. Two trained helpers and a part-time electrician do the visits.'],
          ['Does the money work? Yes', 'Low capital to start, with break-even at 2 to 3 visits a day.'],
        ],
      },
      {
        kind: 'costs', title: 'Where the Rs 320,000 goes', tone: 'mist',
        intro: 'Point at or tap a line to see its share.',
        items: [
          ['Cleaning equipment', 70000, 'Two sets of soft brushes, poles and buckets'],
          ['Water filter and pump', 60000],
          ['Initial marketing', 60000, 'Flyers and social media ads'],
          ['Safety gear', 50000, 'Harnesses, ropes, ladders and gloves'],
          ['Registration and miscellaneous', 35000],
          ['Uniforms, ID cards, branding', 25000],
          ['Booking web app and WhatsApp Business', 20000, 'Includes the domain'],
        ],
      },
      {
        kind: 'custom', title: 'Find the break-even point', C: BreakEven,
        props: {
          label: 'Visits per month', unit: 'visits a month', fixed: 130000, per: 2200, min: 20, max: 120, start: 68,
          note: 'Each visit earns about Rs 2,200 after direct costs. Monthly fixed costs are about Rs 130,000.',
        },
      },
      {
        kind: 'table', title: 'Who we serve first', tone: 'mist',
        head: ['Customer', 'Typical system', 'Priority'],
        rows: [
          ['Homes in DHA, Clifton, Gulshan, PECHS and Johar', '10 to 30 panels', 'High'],
          ['Shops and small offices', '5 to 20 kW', 'High'],
          ['Schools, clinics and mosques', '10 to 40 kW', 'Medium'],
          ['Small factories and warehouses', '20 to 100 kW', 'Later'],
        ],
      },
      {
        kind: 'swot', title: 'Strengths and weak spots',
        items: [
          ['Strengths', ['Low start-up cost', 'Results you can see', 'Booking tech built in-house', 'Repeat customers']],
          ['Weaknesses', ['Labour-based work', 'A new brand', 'Depends on trained staff']],
          ['Opportunities', ['A huge number of installed systems', 'Few certified technicians', 'Net billing', 'Battery servicing']],
          ['Threats', ['Easy to copy', 'Roof accidents', 'Slow rainy season', 'Water shortage']],
        ],
      },
    ],
  },

  plan: {
    label: 'Business plan',
    title: 'One team first, then two, then three',
    lead: 'Fixed prices, monthly plans that keep customers coming back, and growth by adding teams.',
    photo: 'care-array',
    alt: 'Long rows of solar panels on a flat roof',
    blocks: [
      {
        kind: 'table', title: 'Simple, fixed prices',
        head: ['Package', '#Price (Rs)', 'What you get'],
        rows: [
          ['Single visit, up to 10 panels', '2,500', 'Cleaning and visual check'],
          ['Each extra panel', '150', 'Same visit'],
          ['Monthly plan, up to 10 panels', '2,000 / month', '1 cleaning, check-up, report'],
          ['Quarterly plan, up to 10 panels', '6,000 / quarter', '2 cleanings, full check-up'],
          ['Bird-proofing', 'from 8,000', 'Mesh around the panels'],
          ['Commercial', 'Quotation', 'Custom schedule and report'],
        ],
        note: 'Proposed prices, to be confirmed through the field survey.',
      },
      {
        kind: 'table', title: 'One month with one team', tone: 'mist',
        intro: 'About Rs 71,000 is left after monthly costs of Rs 130,000.',
        head: ['Source', '#Quantity', '#Income (Rs)'],
        rows: [
          ['Single visits, average Rs 2,800', '40', '112,000'],
          ['Monthly plan customers', '25', '50,000'],
          ['Bird-proofing jobs', '3', '24,000'],
          ['Small repairs and check-ups', '10', '15,000'],
        ],
        foot: ['Total', '', '201,000'],
      },
      {
        kind: 'years', title: 'Growing by adding teams',
        revenue: [2520000, 5880000, 10080000], profit: [420000, 1580000, 3080000],
        notes: ['One team, 3 visits a day.', 'Two teams, 7 visits a day.', 'Three teams, 12 visits a day.'],
        note: 'Projections, not guaranteed results.',
      },
      {
        kind: 'timeline', title: 'The first 90 days', tone: 'mist',
        items: [
          ['Days 1 to 30', 'Get ready', 'Buy equipment, train two helpers, set up WhatsApp booking, run the field survey, and clean five roofs free for before and after videos.', 'team ready'],
          ['Days 31 to 60', 'Launch', 'Start in two neighbourhoods with flyers and social media ads. Talk to five solar installers about referrals.', '40 paid visits'],
          ['Days 61 to 90', 'Grow', 'Turn happy customers into monthly plans and start a referral discount.', '60 or more visits a month'],
        ],
      },
      {
        kind: 'text', title: 'What sets us apart',
        body: ['“Clean panels, more units, safe hands.” Prices are fixed, staff are trained, and a photo report follows every visit.'],
      },
    ],
  },
}
