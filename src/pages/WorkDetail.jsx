import { useEffect, useState } from 'react'
import Navigation from '../components/Navigation'
import Footer from '../components/Footer'
import ScrollEdgeBlur from '../components/ScrollEdgeBlur'
import { Reveal } from '../components/motion'
import { MEDIA, PROJECTS } from '../data/projects'



/* ── Gallery layouts per type ────────────────────────────────────── */

/* ── Smart Frame (detects aspect ratio) ──────────────────────────── */
function SmartFrame({ src, alt, priority, onClick }) {
  const [aspect, setAspect] = useState(null)

  return (
    <div className="w-full">
      <img
        src={src}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        className={aspect === null ? 'block w-full opacity-0' : 'hidden'}
        onLoad={(e) => {
          const { naturalWidth, naturalHeight } = e.currentTarget
          setAspect(naturalWidth < 800 && naturalHeight > naturalWidth ? 'mobile' : 'desktop')
        }}
      />
      {aspect === 'mobile' && (
        <div className="flex w-full justify-center">
          <div className="w-full max-w-[320px] overflow-hidden rounded-[24px] bg-panel shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_30px_70px_-30px_rgba(0,0,0,0.9)]">
            <img src={src} alt={alt} className="block w-full cursor-zoom-in" onClick={() => onClick?.(src)} />
          </div>
        </div>
      )}
      {aspect === 'desktop' && (
        <div className="overflow-hidden rounded-[16px] bg-panel shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_30px_70px_-30px_rgba(0,0,0,0.9)]">
          <img src={src} alt={alt} className="block w-full cursor-zoom-in" onClick={() => onClick?.(src)} />
        </div>
      )}
    </div>
  )
}

function DashboardGallery({ project, onImageClick }) {
  return (
    <div className="flex flex-col gap-10">
      {project.pages.map((src, i) => (
        <div key={src}>
          <SmartFrame
            src={encodeURI(MEDIA + src)}
            alt={`${project.title} — screen ${i + 1}`}
            priority={i < 2}
            onClick={onImageClick}
          />
        </div>
      ))}
    </div>
  )
}

function MobileGallery({ project, onImageClick }) {
  return (
    <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:grid-cols-4">
      {project.pages.map((src, i) => (
        <div key={src}>
          <div className="overflow-hidden rounded-[24px] bg-panel shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_20px_50px_-24px_rgba(0,0,0,0.9)]">
            <img
              src={encodeURI(MEDIA + src)}
              alt={`${project.title} — screen ${i + 1}`}
              loading={i < 4 ? 'eager' : 'lazy'}
              className="block w-full cursor-zoom-in"
              onClick={() => onImageClick?.(encodeURI(MEDIA + src))}
            />
          </div>
        </div>
      ))}
    </div>
  )
}

function LandingGallery({ project }) {
  return (
    <div className="flex flex-col gap-10">
      {project.pages.map((src, i) => (
        <div key={src} className="overflow-hidden rounded-[16px] bg-panel shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_30px_70px_-30px_rgba(0,0,0,0.9)]">
          <img
            src={encodeURI(MEDIA + src)}
            alt={`${project.title} — page ${i + 1}`}
            loading={i < 2 ? 'eager' : 'lazy'}
            className="block w-full"
          />
        </div>
      ))}
    </div>
  )
}

function VideoGallery({ project }) {
  const videoSrc = project.pages.find((s) => s.endsWith('.mp4'))
  const images = project.pages.filter((s) => !s.endsWith('.mp4'))

  return (
    <div className="flex flex-col gap-10">
      {videoSrc && (
        <div className="overflow-hidden rounded-[16px] bg-panel shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_30px_70px_-30px_rgba(0,0,0,0.9)]">
          <video
            src={encodeURI(MEDIA + videoSrc)}
            muted
            autoPlay
            playsInline
            loop
            controls
            preload="metadata"
            className="block w-full"
          />
        </div>
      )}
      {images.map((src, i) => (
        <div key={src} className="overflow-hidden rounded-[16px] bg-panel shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_30px_70px_-30px_rgba(0,0,0,0.9)]">
          <img
            src={encodeURI(MEDIA + src)}
            alt={`${project.title} — asset ${i + 1}`}
            loading="lazy"
            className="block w-full"
          />
        </div>
      ))}
    </div>
  )
}

function MasonryGallery({ project, onImageClick }) {
  return (
    <div className="columns-1 gap-6 sm:columns-2 lg:columns-3">
      {project.pages.map((src, i) => (
        <div key={src} className="mb-6 break-inside-avoid overflow-hidden rounded-[14px] bg-panel shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_20px_50px_-24px_rgba(0,0,0,0.9)]">
          <img
            src={encodeURI(MEDIA + src)}
            alt={`${project.title} — concept ${i + 1}`}
            loading={i < 6 ? 'eager' : 'lazy'}
            className="block w-full cursor-zoom-in"
            onClick={() => onImageClick?.(encodeURI(MEDIA + src))}
          />
        </div>
      ))}
    </div>
  )
}

/* ── Case-study narrative ────────────────────────────────────────── */

function CaseStudy({ cs }) {
  if (!cs) return null
  const blocks = [
    ['Context', cs.context],
    ['Challenge', cs.challenge],
  ].filter(([, body]) => body)

  return (
    <section className="mx-auto mt-4 mb-24 w-full max-w-[680px]">
      {cs.role && (
        <Reveal once>
          <p className="mb-12 text-center font-mono text-[12.5px] text-muted">{cs.role}</p>
        </Reveal>
      )}

      <div className="flex flex-col gap-11">
        {blocks.map(([label, body]) => (
          <Reveal once key={label}>
            <div>
              <h3 className="mb-3 v-eyebrow !text-[11px]">{label}</h3>
              <p className="text-[18px] leading-[1.6] tracking-[-0.01em] text-fg2">{body}</p>
            </div>
          </Reveal>
        ))}

        {cs.approach?.length > 0 && (
          <Reveal once>
            <div>
              <h3 className="mb-4 v-eyebrow !text-[11px]">Approach</h3>
              <ol className="flex flex-col gap-4">
                {cs.approach.map((step, i) => (
                  <li key={i} className="flex gap-4">
                    <span className="mt-[4px] font-mono text-[12.5px] text-vio-l">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <p className="text-[17px] leading-[1.6] tracking-[-0.01em] text-fg2">{step}</p>
                  </li>
                ))}
              </ol>
            </div>
          </Reveal>
        )}

        {cs.outcome && (
          <Reveal once>
            <div className="v-panel v-light v-beam !rounded-[20px] px-7 py-6">
              <span aria-hidden="true" className="v-beam__ring"><span className="v-beam__spin" /></span>
              <h3 className="mb-3 v-eyebrow !text-[11px]">Outcome</h3>
              <p className="text-[18px] leading-[1.6] tracking-[-0.01em] text-ink">{cs.outcome}</p>
            </div>
          </Reveal>
        )}
      </div>
    </section>
  )
}

/* ── Detail page ─────────────────────────────────────────────────── */

export default function WorkDetail() {
  const path = typeof window !== 'undefined' ? window.location.pathname : '/'
  const slug = path.split('/').pop()
  const project = PROJECTS.find((p) => p.slug === slug)

  const [activeImage, setActiveImage] = useState(null)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  if (!project) {
    return (
      <div className="relative min-h-screen overflow-x-clip">
        <Navigation />
        <main className="mx-auto flex min-h-[60vh] max-w-[960px] flex-col items-center justify-center px-5 text-center">
          <h1 className="font-display text-[32px] font-medium text-white">Project not found</h1>
          <p className="mt-3 text-[16px] text-muted">The project you're looking for doesn't exist.</p>
          <a
            href="/works"
            className="v-btn mt-6"
          >
            ← Back to all works
          </a>
        </main>
        <Footer />
      </div>
    )
  }

  return (
    <div className="relative min-h-screen overflow-x-clip">
      <Navigation />

      <main className="relative mx-auto flex max-w-[1100px] flex-col px-5">
        {/* header */}
        <div className="flex flex-col items-center pt-[96px] text-center">
          <Reveal once duration={950}>
            <a
              href="/works"
              className="mb-8 inline-flex items-center gap-1.5 font-inter text-[13px] font-medium text-muted transition-colors hover:text-white"
            >
              ← Back to all works
            </a>
          </Reveal>

          <Reveal once delay={60} duration={950}>
            <span className="font-mono text-[13px] text-subtle">{project.id}</span>
            <h1 className="mt-2 font-display text-[clamp(36px,5vw,56px)] font-medium leading-[1.05] tracking-[-0.035em] text-white">
              {project.title}
            </h1>
          </Reveal>

          <Reveal once delay={120} duration={950}>
            <span className="mt-4 inline-block w-fit rounded-full bg-white/[0.06] px-3 py-1 font-mono text-[12px] text-fg2 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]">
              {project.tag}
            </span>
            <p className="v-lede mt-5 max-w-[560px] !text-[17px]">
              {project.desc}
            </p>
          </Reveal>
        </div>

        {/* case-study narrative */}
        {project.caseStudy && <CaseStudy cs={project.caseStudy} />}

        {/* gallery */}
        <section className="mb-32 w-full mt-14">
          {project.type === 'dashboard' && <DashboardGallery project={project} onImageClick={setActiveImage} />}
          {project.type === 'mobile' && <MobileGallery project={project} onImageClick={setActiveImage} />}
          {project.type === 'landing' && <LandingGallery project={project} />}
          {project.type === 'video' && <VideoGallery project={project} />}
          {project.type === 'gallery' && <MasonryGallery project={project} onImageClick={setActiveImage} />}
        </section>
      </main>

      <Footer />

      {/* Lightbox Overlay */}
      {activeImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-5 backdrop-blur-sm cursor-zoom-out"
          onClick={() => setActiveImage(null)}
        >
          <img
            src={activeImage}
            alt="Enlarged view"
            className="max-h-full max-w-full rounded-md object-contain shadow-2xl cursor-default"
            onClick={(e) => e.stopPropagation()}
          />
          <button
            className="absolute right-6 top-6 flex size-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
            onClick={() => setActiveImage(null)}
            aria-label="Close lightbox"
          >
            ✕
          </button>
        </div>
      )}
    </div>
  )
}
