import { useState } from 'react'
import { Next, PageHead } from '../components/Bits.jsx'

const roles = [
  {
    id: 'driver', name: 'EV driver', where: 'Mobile app',
    can: ['Create a profile and add a vehicle', 'Search stations on a map with filters', 'See cost and time estimates', 'Request a booking', 'Ask for emergency mobile charging', 'Find a technician and describe a fault', 'Rate a service and get help'],
    screen: ['Nearby stations', [['Sample station A', 'Free'], ['Sample station B', 'Busy'], ['Sample station C', 'Free']], 'Request a slot'],
  },
  {
    id: 'station', name: 'Station operator', where: 'Web dashboard',
    can: ['Manage the station profile', 'Set rates and operating hours', 'Update availability', 'Accept or decline booking requests'],
    screen: ['Booking requests', [['30 kWh, 2:00 pm', 'New'], ['45 kWh, 3:30 pm', 'New'], ['20 kWh, 11:00 am', 'Done']], 'Accept request'],
  },
  {
    id: 'mobile', name: 'Mobile charger', where: 'Web dashboard',
    can: ['Receive requests in the service area', 'Check vehicle and connector match', 'Confirm availability and arrival time', 'Update the request status'],
    screen: ['Requests near you', [['CCS2, low battery', 'New'], ['Type 2, stopped', 'On the way']], 'Confirm and go'],
  },
  {
    id: 'tech', name: 'Technician', where: 'Web dashboard',
    can: ['Show training and service categories', 'Set the service area', 'Manage appointment requests', 'Update job status'],
    screen: ['Appointments', [['Battery check', 'Today'], ['Charging fault', 'Tomorrow'], ['Motor controller', 'New']], 'Open job'],
  },
  {
    id: 'admin', name: 'Administrator', where: 'Web dashboard',
    can: ['Review provider submissions', 'Manage users', 'Handle reports', 'Watch service quality'],
    screen: ['Waiting for review', [['New station', 'Check'], ['New technician', 'Check'], ['Wrong rate report', 'Open']], 'Review'],
  },
]

export default function AppTour() {
  const [id, setId] = useState('driver')
  const r = roles.find((x) => x.id === id)

  return (
    <>
      <PageHead
        id="connect"
        title="One platform, five kinds of user"
        lead="Drivers use a mobile app. Partners and the EV Connect team work from a web dashboard."
        photo="ev-plug"
        alt="A charging cable plugged into the side of an electric car on a city street"
      />

      <section className="band">
        <div className="wrap">
          <h2>See what each person can do</h2>
          <div className="tabs" role="group" aria-label="User type">
            {roles.map((x) => (
              <button key={x.id} type="button" aria-pressed={id === x.id} onClick={() => setId(x.id)}>{x.name}</button>
            ))}
          </div>
          <div className="tour" key={id}>
            <div aria-live="polite">
              <h3>{r.name}</h3>
              <p>{r.where}</p>
              <ul className="plain">{r.can.map((c) => <li key={c}>{c}</li>)}</ul>
            </div>
            <div className={`device ${id === 'driver' ? 'phone' : 'desk'}`} aria-hidden="true">
              <p className="device-top">EV Connect</p>
              <p className="device-title">{r.screen[0]}</p>
              <ul>{r.screen[1].map(([a, b]) => <li key={a}><span>{a}</span><b>{b}</b></li>)}</ul>
              <p className="device-btn">{r.screen[2]}</p>
            </div>
          </div>
          <p className="src block-note">Screens are early sketches with sample data. The app has not been built yet.</p>
        </div>
      </section>

      <section className="band band-mist">
        <div className="wrap">
          <h2>How the first version is built</h2>
          <dl className="who who-2">
            <div><dt>The parts</dt><dd>A mobile-friendly app, a backend with a database, map and location services, and a web dashboard for providers.</dd></div>
            <div><dt>Station status</dt><dd>Operators update it by hand at first. Live status can come later through charger protocols such as OCPP.</dd></div>
            <div><dt>Payments and alerts</dt><dd>Added once they are feasible and partners are ready.</dd></div>
            <div><dt>Privacy</dt><dd>Location and account data are protected with access controls and secure connections.</dd></div>
          </dl>
        </div>
      </section>

      <Next to="/connect/partners" label="Go to Join as a partner">Next in EV Connect</Next>
    </>
  )
}
