// The VoltSun mark: the sun over a solar panel
export default function Logo({ size = 30 }) {
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden="true" className="logo">
      <circle cx="16" cy="11" r="7" fill="var(--sun)" />
      <path d="M4 28l4-10h16l4 10z" fill="var(--blue)" />
      <path d="M16 18v10M6 23h20" stroke="#fff" strokeWidth="1.5" />
    </svg>
  )
}
