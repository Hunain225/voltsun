import photos from '../content/photos.json'

export default function Credits() {
  return (
    <section className="band">
      <div className="wrap">
        <h1>Photo credits</h1>
        <p className="lede">
          These photos are free to use under open licences. They show similar work and
          places, not VoltSun’s own projects or staff.
        </p>
        <p>We resized and compressed them, and some are cropped on the page. Share-alike photos keep their original licence.</p>
        <ul className="credits">
          {Object.entries(photos).map(([n, p]) => (
            <li key={n}>
              <img src={`/photos/${n}-s.webp`} alt="" width={p.w} height={p.h} loading="lazy" />
              <p>
                <a href={p.page} target="_blank" rel="noreferrer">{p.title}</a>
                <small>{p.by}, {p.licUrl ? <a href={p.licUrl} target="_blank" rel="noreferrer">{p.lic}</a> : p.lic}</small>
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
