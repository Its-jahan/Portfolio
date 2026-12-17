import { Reveal } from '../motion'

/* A framed section: a hairline across the top, crosses where it meets the rails. */
export function Section({ id, className = '', children }) {
  return (
    <section id={id} className={`v-sec ${className}`}>
      {children}
    </section>
  )
}

/* The section header used across v2: a two-tone title on the left and a short
   note (plus an optional action) bottom-aligned on the right. */
export function SectionHead({ eyebrow, title, em, children, action, className = '' }) {
  return (
    <div className={`grid items-end gap-6 md:grid-cols-[1.7fr_1fr] md:gap-14 ${className}`}>
      <Reveal>
        {eyebrow && <span className="v-eyebrow">{eyebrow}</span>}
        <h2 className="v-h2 mt-5">
          {title}
          {em && <em>{em}</em>}
        </h2>
      </Reveal>
      {(children || action) && (
        <Reveal delay={120}>
          {children && <p className="v-lede max-w-[400px]">{children}</p>}
          {action && <div className="mt-5">{action}</div>}
        </Reveal>
      )}
    </div>
  )
}

export function Arrow({ size = 14, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true" className={className}>
      <path d="M3 8h10m0 0L8.5 3.5M13 8l-4.5 4.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
