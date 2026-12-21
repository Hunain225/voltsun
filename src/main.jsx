import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import '@fontsource-variable/archivo/wdth.css'
import './styles.css'
import Layout from './components/Layout.jsx'
import Home from './pages/Home.jsx'
import Install from './pages/Install.jsx'
import Care from './pages/Care.jsx'
import Charge from './pages/Charge.jsx'
import Connect from './pages/Connect.jsx'
import Plan from './pages/Plan.jsx'
import Book from './pages/Book.jsx'
import NotFound from './pages/NotFound.jsx'

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="install" element={<Install />} />
          <Route path="care" element={<Care />} />
          <Route path="charge" element={<Charge />} />
          <Route path="connect" element={<Connect />} />
          <Route path="plan" element={<Plan />} />
          <Route path="book" element={<Book />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </React.StrictMode>,
)
