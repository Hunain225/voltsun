// From Hunain Naveed's presentation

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

}
