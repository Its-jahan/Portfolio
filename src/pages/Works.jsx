import { useEffect, useRef, useState } from 'react'
import Navigation from '../components/Navigation'
import Footer from '../components/Footer'
import ScrollEdgeBlur from '../components/ScrollEdgeBlur'
import { Reveal, useScrollProgress, subscribeScroll, clamp01, easeOut, seg } from '../components/motion'
import { MEDIA, PROJECTS } from '../data/projects'

function ProjectRow({ project, index }) {
  const rowRef = useRef(null)
  const frameRef = useRef(null)
  const imgRef = useRef(null)
  const p = useScrollProgress(rowRef)
  const [travel, setTravel] = useState(0)

  const isScrollable = project.type === 'landing'

  useEffect(() => {
    if (project.video || !isScrollable) return
    const measure = () => {
      const frame = frameRef.current
      const img = imgRef.current
      if (!frame || !img || !img.naturalWidth) return
      const scaledH = (img.naturalHeight / img.naturalWidth) * frame.clientWidth
      setTravel(Math.max(0, scaledH - frame.clientHeight))
    }
    const img = imgRef.current
    if (img) {
      if (img.complete) measure()
      else img.addEventListener('load', measure, { once: true })
    }
    return subscribeScroll(measure)
  }, [project.video, isScrollable])

  const scrub = easeOut(seg(p, 0.08, 0.92))

  const handleClick = () => {
    window.location.href = `/works/${project.slug}`
  }

  return (
    <section
      ref={rowRef}
      className="relative w-full"
      style={{ height: project.video || !isScrollable || travel === 0 ? 'auto' : '210vh' }}
    >
      <div
        className={`${project.video || !isScrollable || travel === 0 ? 'flex min-h-[100vh] items-center py-24' : 'sticky top-0 flex h-screen items-center'} w-full`}
      >
        <div
          className="mx-auto grid w-full max-w-[1160px] cursor-pointer grid-cols-1 gap-8 px-5 py-14 md:grid-cols-[340px_1fr] md:gap-14 md:py-0"
          onClick={handleClick}
          role="link"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && handleClick()}
        >
          {/* case-study text */}
          <div className="flex flex-col justify-center">
            <Reveal>
              <span className="font-mono text-[12.5px] text-subtle">{project.id}</span>
              <h2 className="mt-2 font-display text-[30px] font-medium leading-[1.12] tracking-[-0.03em] text-white">
                {project.title}
              </h2>
              <span className="mt-3 inline-block w-fit rounded-full bg-white/[0.06] px-[10px] py-[4px] font-mono text-[11.5px] text-fg2 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]">
                {project.tag}
              </span>
              <p className="mt-4 max-w-[340px] text-[15.5px] leading-[1.6] text-muted">
                {project.desc}
              </p>
              <span className="mt-5 inline-flex items-center gap-1.5 font-inter text-[13px] font-medium text-vio-l">
                View project →
              </span>
            </Reveal>
          </div>

          {/* media frame */}
          <div
            ref={frameRef}
            className="relative h-[52vh] overflow-hidden rounded-[20px] bg-panel shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_30px_80px_-30px_rgba(255,255,255,0.158)] md:h-[74vh]"
            style={{
              display: 'flex',
              alignItems: isScrollable ? 'flex-start' : 'center',
              justifyContent: 'center',
            }}
          >
            {project.video ? (
              <video
                src={encodeURI(MEDIA + project.src)}
                muted
                autoPlay
                playsInline
                loop
                preload="metadata"
                className="absolute inset-0 h-full w-full object-cover"
              />
            ) : isScrollable ? (
              <img
                ref={imgRef}
                src={encodeURI(MEDIA + project.src)}
                alt={`${project.title} — full page design`}
                loading={index < 2 ? 'eager' : 'lazy'}
                className="block w-full"
                style={{
                  transform: `translateY(${-scrub * travel}px)`,
                  willChange: 'transform',
                }}
              />
            ) : project.type === 'mobile' ? (
              <img
                src={encodeURI(MEDIA + project.src)}
                alt={`${project.title} — mobile design`}
                loading={index < 2 ? 'eager' : 'lazy'}
                className="h-full w-full object-contain p-[40px]"
              />
            ) : (
              /* dashboard / gallery — centered, contained */
              <img
                src={encodeURI(MEDIA + project.src)}
                alt={`${project.title} — dashboard design`}
                loading={index < 2 ? 'eager' : 'lazy'}
                className="h-full w-full object-contain p-[40px]"
              />
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

export default function Works() {
  return (
    <div className="relative min-h-screen overflow-x-clip">
      <Navigation />

      <main className="relative mx-auto flex max-w-[1160px] flex-col px-5">
        {/* page intro */}
        <div className="flex flex-col items-center pt-[96px] text-center">
          <Reveal once duration={950}>
            <span className="v-eyebrow">Selected work</span>
            <h1 className="v-h2 mt-5">
              A selection<em>of the work.</em>
            </h1>
          </Reveal>
          <Reveal once delay={120} duration={950}>
            <p className="v-lede mt-5 max-w-[560px]">
              A curated collection of projects across brand strategy, visual identity, web design, development,
              and visual content. Each project represents a specific brief, a specific challenge, and a specific
              outcome.
            </p>
          </Reveal>
        </div>

        <div className="mt-6 flex flex-col">
          {PROJECTS.map((project, i) => (
            <ProjectRow key={project.id} project={project} index={i} />
          ))}
        </div>
      </main>

      <Footer />
    </div>
  )
}
