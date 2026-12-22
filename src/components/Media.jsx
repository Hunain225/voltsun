import { useEffect, useRef, useState } from 'react'
import photos from '../content/photos.json'
import { arts } from './Scenes.jsx'

export const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Turns true once the element has scrolled into view, and stays true.
export function useInView(margin = '0px 0px -12% 0px') {
  const ref = useRef(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return setSeen(true)
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setSeen(true); io.disconnect() }
    }, { rootMargin: margin })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [margin])
  return [ref, seen]
}

export function Photo({ n, alt, cap, eager, sizes = '(max-width: 900px) 100vw, 560px', className = '' }) {
  const [ref, seen] = useInView()
  const p = photos[n]
  const art = arts[n]
  return (
    <figure ref={ref} className={`photo ${art ? 'photo-art' : ''} ${seen || eager ? 'in' : ''} ${className}`}>
      <span className="photo-box">
        {art ? art(alt) : <img
          src={`/photos/${n}.webp`}
          srcSet={`/photos/${n}-s.webp 640w, /photos/${n}.webp ${p.w}w`}
          sizes={sizes}
          width={p.w}
          height={p.h}
          alt={alt}
          loading={eager ? 'eager' : 'lazy'}
        />}
      </span>
      {cap && <figcaption>{cap}</figcaption>}
    </figure>
  )
}

// Counts up to a number once it is on screen. Other text shows as it is.
export function Count({ to, pre = '', post = '' }) {
  const [ref, seen] = useInView()
  const [v, setV] = useState(0)
  useEffect(() => {
    if (!seen) return
    if (calm()) return setV(to)
    const t0 = performance.now()
    let id
    const tick = (t) => {
      const k = Math.min(1, (t - t0) / 1100)
      setV(to * (1 - (1 - k) ** 3))
      if (k < 1) id = requestAnimationFrame(tick)
    }
    id = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(id)
  }, [seen, to])
  const text = (x) => `${pre}${Math.round(x).toLocaleString('en-US')}${post}`
  return <span ref={ref}><span aria-hidden="true">{text(v)}</span><span className="vh">{text(to)}</span></span>
}
