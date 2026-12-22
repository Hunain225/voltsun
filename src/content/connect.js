// From Ubaid Raza's project proposal
import { MarketSize } from '../components/Toys.jsx'

export default {
  idea: {
    label: 'The idea',
    title: 'Find. Charge. Repair. Stay connected.',
    lead: 'EV owners in Pakistan have to search in many places for a charger, for help on the road, and for a mechanic who knows electric cars.',
    photo: 'ev-post',
    alt: 'A charging cable plugged into a street charging post',
    blocks: [
      {
        kind: 'defs', title: 'Four problems, one driver',
        items: [
          ['Finding a charger', 'It is hard to discover nearby stations and compare rates, connectors and hours.'],
          ['Running low', 'A driver may reach an area with no suitable station and need a charge brought to them.'],
          ['Getting it fixed', 'Many mechanics lack the training or tools to repair EV systems safely.'],
          ['Scattered information', 'Charging and service details sit in different places, so every trip takes extra effort.'],
        ],
        note: 'The scale of each problem will be confirmed through primary research.',
      },
      {
        kind: 'photo', title: 'Find and book a charging station', tone: 'mist',
        list: ['Stations on a map, with search by location', 'Rate, power, connector, hours and contact details where verified', 'Station status and booking requests', 'An estimated cost from the energy needed and the rate per kWh', 'Ratings and feedback'],
        photo: 'ev-station', alt: 'A covered electric car charging station in Hyderabad at night', cap: 'A public charging station in Hyderabad, India',
      },
      {
        kind: 'photo', title: 'Call for a mobile charge', flip: true,
        body: ['The driver sends a location, car model and connector. The request goes to a partner, who confirms and shares an arrival time.', 'EV Connect will not buy its own vans at launch. It coordinates existing mobile charging and roadside partners.'],
        photo: 'ev-plug', alt: 'A charging cable plugged into the side of an electric car on a city street',
      },
      {
        kind: 'photo', title: 'Reach a trained technician', tone: 'mist',
        body: ['A searchable directory of EV-trained technicians and workshops. Drivers pick their model, describe the fault and ask for a diagnosis or appointment.'],
        list: ['EV diagnostics', 'Battery management systems', 'Motor and controller', 'Charging systems and power electronics'],
        photo: 'ev-lab', alt: 'Two engineers fitting a battery pack in the back of a car',
      },
      {
        kind: 'list', title: 'What the project sets out to do',
        items: ['Bring charging discovery, booking and support into one platform', 'Cut the effort of finding charging options', 'Connect drivers with emergency mobile charging', 'Improve access to trained EV technicians', 'Grow through partnerships instead of heavy assets', 'Build trust with clear information, feedback and service records'],
      },
    ],
  },

  feasibility: {
    label: 'Feasibility',
    title: 'Light on assets, so the first test is demand',
    lead: 'The technology is well established. What has to be proven is that drivers will use it and partners will join.',
    photo: 'ev-green',
    alt: 'An electric car plugged into a green fast charger',
    blocks: [
      {
        kind: 'defs', title: 'Four questions',
        items: [
          ['Can it be built?', 'Yes, with standard mobile, web, database and map tools. The first version can use manual status updates.'],
          ['Can it be run?', 'It depends on signing up partners, checking them, handling requests and watching service quality.'],
          ['Does the money work?', 'Partnerships cut the capital needed. Software, staff, marketing and support still cost money, so a full model is required.'],
          ['Do people want it?', 'A pilot should measure real requests, completed bookings, repeat use and willingness to pay.'],
        ],
      },
      {
        kind: 'custom', title: 'How big could the market be?', tone: 'mist', C: MarketSize,
        intro: 'This is what drivers might spend on charging, not what EV Connect would earn.',
      },
      {
        kind: 'photo', title: 'Who it is for',
        body: ['Drivers: private EV owners who need charging, emergency help or repairs.', 'Partners: charging-station operators, mobile charging providers, roadside companies, workshops and technicians.', 'The first launch area will be a major city, chosen after mapping its stations, partners and demand.'],
        photo: 'ev-pair', alt: 'Two electric cars parked in green charging bays',
      },
      {
        kind: 'list', title: 'What must be checked before launch', tone: 'mist',
        items: ['The number of registered EVs and working public chargers in the launch cities', 'What EV owners say about charging, emergencies, repairs and price', 'Commercial terms with stations, mobile chargers and workshops', 'Technical compatibility, insurance, liability and safety', 'A full financial forecast'],
      },
      {
        kind: 'text', title: 'Why it could win',
        body: ['Three related needs sit in one place: booking a charger, getting a mobile charge and finding EV repair. EV Connect coordinates providers who already exist instead of building costly infrastructure first.'],
      },
    ],
  },

  plan: {
    label: 'Business plan',
    title: 'Earn from partners, grow in five phases',
    lead: 'Providers pay to be listed and booked. Drivers are never charged a fee they were not told about.',
    photo: 'ev-station',
    alt: 'A covered electric car charging station at night',
    blocks: [
      {
        kind: 'table', title: 'How it earns', wide: true,
        head: ['Source', 'How it works'],
        rows: [
          ['Onboarding fee', 'Rs 5,000 once, when a verified partner joins'],
          ['Provider subscription', 'Rs 3,000 a month for the dashboard and management tools'],
          ['Booking commission', '8% of bookings made through EV Connect'],
          ['Mobile charging fee', 'A disclosed coordination fee or commission'],
          ['Technician commission', 'A referral fee for completed diagnosis or repair'],
          ['Featured listings', 'Paid visibility, clearly separated from normal results'],
        ],
        note: 'Proposed fees, to be tested in interviews with operators, technicians and EV owners.',
      },
      {
        kind: 'timeline', title: 'Five phases', tone: 'mist',
        items: [
          ['Phase 1', 'Research and first version', 'Validate needs, map partners, and build the app, directory, booking requests and a basic dashboard.'],
          ['Phase 2', 'Charging pilot', 'Launch in a limited area, sign up stations, and test listing accuracy, bookings and support.'],
          ['Phase 3', 'Mobile charging', 'Add qualified partners. Test routing, compatibility checks, safety and completion.'],
          ['Phase 4', 'Technician network', 'Verify technicians and workshops, then open service categories and appointments.'],
          ['Phase 5', 'Expansion', 'Improve automation, connect supported chargers, widen coverage and refine prices.'],
        ],
      },
      {
        kind: 'list', title: 'How drivers and partners will hear about it',
        items: ['Partnerships with EV dealers, stations, workshops and roadside companies', 'EV owner communities, social media groups and useful guides', 'Introductory packages for early providers', 'Referral rewards and customer feedback', 'One small area first, then expansion as demand shows'],
      },
      {
        kind: 'risks', title: 'Risks and responses', tone: 'mist',
        items: [
          ['Too few partners', 'Launch in a focused area and expand only with dependable partners.'],
          ['Wrong station information', 'Require updates, show when each was last updated and let drivers report errors.'],
          ['A mobile charger that does not fit', 'Confirm vehicle, connector, voltage and capacity before anyone sets out.'],
          ['High-voltage danger', 'Use qualified technicians and written procedures only.'],
          ['Delays and cancellations', 'Give realistic estimates, track status and agree service standards.'],
          ['Trust and privacy', 'Verify providers, protect user data and be clear about prices and limits.'],
          ['Uncertain finances', 'Prove demand and unit costs in a pilot before spending more.'],
        ],
      },
      {
        kind: 'list', title: 'Later on',
        items: ['Live status from compatible chargers', 'In-app payments and digital receipts', 'Battery health checks and EV inspections', 'Services for commercial fleets', 'More cities, once demand and coverage are proven'],
      },
    ],
  },
}
