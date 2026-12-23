import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import '@fontsource-variable/inter'
import './styles.css'
import './pages.css'
import './theme.css'
import Layout from './components/Layout.jsx'
import Home from './pages/Home.jsx'
import Install from './pages/Install.jsx'
import Wind from './pages/Wind.jsx'
import Care from './pages/Care.jsx'
import Charge from './pages/Charge.jsx'
import Connect from './pages/Connect.jsx'
import AppTour from './pages/AppTour.jsx'
import Info from './pages/Info.jsx'
import Partners from './pages/Partners.jsx'
import Join, { JoinTerms } from './pages/Join.jsx'
import Team from './pages/Team.jsx'
import { About, Contact, Faq, Policies } from './pages/Trust.jsx'
import Book, { ServiceBook } from './pages/Book.jsx'
import Requests from './pages/Requests.jsx'
import Credits from './pages/Credits.jsx'
import NotFound from './pages/NotFound.jsx'

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="install" element={<Install />} />
          <Route path="install/wind" element={<Wind />} />
          <Route path="care" element={<Care />} />
          <Route path="charge" element={<Charge />} />
          <Route path="connect" element={<Connect />} />
          <Route path="connect/app" element={<AppTour />} />
          <Route path="connect/partners" element={<Partners />} />
          <Route path="partners" element={<Join />} />
          <Route path="partners/terms" element={<JoinTerms />} />
          <Route path="about" element={<About />} />
          <Route path="contact" element={<Contact />} />
          <Route path="faq" element={<Faq />} />
          <Route path="policies" element={<Policies />} />
          <Route path="team" element={<Team />} />
          <Route path="plan" element={<Navigate to="/" replace />} />
          <Route path="book" element={<Book />} />
          <Route path="requests" element={<Requests />} />
          <Route path="credits" element={<Credits />} />
          {/* /care/idea and so on, built from src/content */}
          {['install', 'care', 'charge', 'connect'].map((s) => <Route key={s} path={`${s}/book`} element={<ServiceBook service={s} />} />)}
          <Route path=":service/:page" element={<Info />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </React.StrictMode>,
)
