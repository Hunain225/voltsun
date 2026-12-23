import { Navigate, useParams } from 'react-router-dom'
import Blocks from '../components/Blocks.jsx'
import { Next, PageHead } from '../components/Bits.jsx'
import { byId } from '../data.js'
import care from '../content/care.js'
import charge from '../content/charge.js'
import connect from '../content/connect.js'
import install from '../content/install.js'
import NotFound from './NotFound.jsx'

const content = { install, care, charge, connect }

export default function Info() {
  const { service, page } = useParams()
  // Feasibility and business plan pages were taken down: send old links to the service
  if ((page === 'feasibility' || page === 'plan') && content[service]) return <Navigate to={`/${service}`} replace />
  const c = content[service]?.[page]
  if (!c) return <NotFound />

  const s = byId[service]
  const i = s.pages.findIndex(([slug]) => slug === page)
  const next = s.pages[i + 1]

  return (
    <div key={service + page}>
      <PageHead id={service} title={c.title} lead={c.lead} photo={c.photo} alt={c.alt} />
      <Blocks blocks={c.blocks} />
      {next
        ? <Next to={`${s.path}/${next[0]}`} label={`Go to ${next[1]}`}>Next in {s.name}</Next>
        : <Next to={`/${service}/book`} label="Book this service">That is the idea. Ready to try it?</Next>}
    </div>
  )
}
