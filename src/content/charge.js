// From Hassam Ali's presentation

export default {
  idea: {
    label: 'The idea',
    title: 'E-bikes are here. Places to charge them are not.',
    lead: 'Many riders have no safe place to charge outside home. A solar station gives them one, even during load-shedding.',
    photo: 'karachi-road',
    alt: 'Motorbikes, rickshaws and cars on a busy road in Karachi',
    blocks: [
      {
        kind: 'photo', title: 'The problem riders face',
        list: ['More people ride electric bikes each year', 'Few safe places to charge away from home', 'Electricity is costly', 'Load-shedding interrupts charging'],
        photo: 'art-charge', alt: 'Drawing of an e-bike charging in a bay under a solar canopy',
      },
      {
        kind: 'photo', title: 'The idea: charge from the sun', tone: 'mist', flip: true,
        body: ['A public station with charging bays under solar panels. Riders pay a small fee for each charge.', 'It belongs where bikes already stop: markets, campus areas, shops and busy roads.'],
        photo: 'charge-carport', alt: 'Parking bays under a roof of solar panels', cap: 'A solar canopy over parking bays. Ours would be smaller and built for e-bikes.',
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

}
