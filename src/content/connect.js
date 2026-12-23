// From Ubaid Raza's project proposal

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
        photo: 'ev-green', alt: 'An electric car plugged into a public fast charger',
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

}
