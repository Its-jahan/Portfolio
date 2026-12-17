import { useEffect, useRef, useState } from 'react'
import headshot from '../assets/headshot.png'
import iconCopy from '../assets/icon-copy.svg'
import iconLinkedin from '../assets/icon-linkedin.svg'
import iconGithub from '../assets/icon-github.svg'
import { SPRING, EASE, reducedMotion, Reveal } from './motion'
import { Section, Arrow } from './v2/Section'

const EMAIL = 'apply.jahan@gmail.com'

// an example conversation, played back like a chat
const THREAD = [
  { from: 'me', text: 'yo your portfolio is clean af 🔥' },
  { from: 'me', text: "what's your story?" },
  { from: 'them', text: "haha thanks 🙏 honestly i'm fully self-taught." },
  { from: 'them', text: 'found something beautiful on the internet one day, got obsessed figuring out how it worked, and never really stopped.' },
  { from: 'me', text: "i built a site with AI but it's kind of a mess 😅 can you clean it up and redesign it properly?" },
  { from: 'them', text: "yes, don't worry 🙌 turning messy, complex products into clean, shippable design is literally my thing." },
  { from: 'me', text: "that's sick. how do i reach you?" },
  { from: 'them', text: 'fastest way is email, keep it short 👇' },
]

function TypingDots() {
  return (
    <div className="flex h-[33px] w-[58px] items-center justify-center gap-[4px] rounded-t-[18px] rounded-bl-[5px] rounded-br-[18px] bg-[#1c1c22] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.05)]">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="size-[7px] rounded-full bg-[#6b6b76]"
          style={{ animation: `typing-dot 1.2s ease-in-out ${i * 0.18}s infinite` }}
        />
      ))}
    </div>
  )
}

function Bubble({ from, children }) {
  const isMe = from === 'me'
  return (
    <div className={`flex w-full ${isMe ? 'justify-end' : 'justify-start'}`}>
      <p
        className={`max-w-[78%] rounded-t-[18px] px-3.5 py-[7px] font-chat text-[14px] leading-[19.6px] ${
          isMe
            ? 'rounded-bl-[18px] rounded-br-[5px] bg-[linear-gradient(135deg,#7a6bff,#5b4be6)] text-white shadow-[0_6px_18px_-10px_rgba(108,92,255,0.9)]'
            : 'rounded-bl-[5px] rounded-br-[18px] bg-[#1c1c22] text-fg2 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.05)]'
        }`}
        style={{ animation: `v-pop 480ms ${SPRING} both`, transformOrigin: isMe ? 'bottom right' : 'bottom left' }}
      >
        {children}
      </p>
    </div>
  )
}

/* plays the thread once it is on screen; "Replay" starts it again */
function ChatPanel() {
  const ref = useRef(null)
  const scroller = useRef(null)
  const [n, setN] = useState(reducedMotion() ? THREAD.length : 0)
  const [typing, setTyping] = useState(false)
  const [run, setRun] = useState(0)
  const [seen, setSeen] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), { threshold: 0.35 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (!seen || reducedMotion()) return
    let alive = true
    const timers = []
    const wait = (ms) => new Promise((r) => timers.push(setTimeout(r, ms)))
    ;(async () => {
      setN(0)
      await wait(350)
      for (let i = 0; i < THREAD.length && alive; i++) {
        if (THREAD[i].from === 'them') {
          setTyping(true)
          await wait(650 + Math.min(900, THREAD[i].text.length * 9))
          if (!alive) return
          setTyping(false)
        } else await wait(i === 0 ? 0 : 700)
        if (!alive) return
        setN(i + 1)
      }
    })()
    return () => {
      alive = false
      timers.forEach(clearTimeout)
    }
  }, [seen, run])

  // keep the newest message in view
  useEffect(() => {
    const s = scroller.current
    if (s) s.scrollTo({ top: s.scrollHeight, behavior: reducedMotion() ? 'auto' : 'smooth' })
  }, [n, typing])

  const done = n >= THREAD.length

  return (
    <div ref={ref} className="v-panel v-light flex h-[520px] flex-col overflow-hidden !rounded-[26px]">
      <div className="flex items-center gap-3 px-5 py-4 shadow-[inset_0_-1px_0_rgba(255,255,255,0.07)]">
        <img src={headshot} alt="" className="size-9 rounded-full object-cover ring-1 ring-white/15" />
        <div className="leading-tight">
          <p className="text-[14px] font-medium text-ink">Jahan</p>
          <p className="text-[11.5px] text-muted">{typing ? 'typing…' : 'Example conversation'}</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setSeen(true)
            setRun((r) => r + 1)
          }}
          className="ml-auto rounded-full px-3 py-1.5 text-[12px] font-medium text-muted transition-colors hover:bg-white/[0.06] hover:text-white"
          style={{ opacity: done ? 1 : 0, pointerEvents: done ? 'auto' : 'none', transition: `opacity 400ms ${EASE}` }}
        >
          Replay
        </button>
      </div>
      <div
        ref={scroller}
        className="v-nolines flex flex-1 flex-col gap-1.5 overflow-y-auto px-4 py-5 [mask-image:linear-gradient(transparent,#000_28px)]"
      >
        <div className="flex-1" />
        {THREAD.slice(0, n).map((m, i) => (
          <Bubble key={`${run}-${i}`} from={m.from}>
            {m.text}
          </Bubble>
        ))}
        {typing && <TypingDots />}
        {done && (
          <div className="flex justify-start" style={{ animation: `v-pop 480ms ${SPRING} both`, transformOrigin: 'bottom left' }}>
            <div className="rounded-2xl bg-[#1c1c22] px-3.5 py-2.5 font-mono text-[13.5px] text-ink shadow-[inset_0_0_0_1px_rgba(179,170,255,0.18)]">
              {EMAIL}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function Pill({ href, icon, children, ...rest }) {
  return (
    <a
      href={href}
      className="flex h-[38px] items-center justify-center gap-2 rounded-full bg-white/[0.06] px-4 text-[13.5px] font-medium text-ink shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)] transition-colors hover:bg-white/[0.11]"
      {...rest}
    >
      <img src={icon} alt="" className="size-3.5 invert" />
      {children}
    </a>
  )
}

export default function ContactChat() {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      // clipboard unavailable
    }
  }

  return (
    <Section id="contact">
      <div className="grid items-center gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-14">
        <Reveal>
          <span className="v-eyebrow">Contact</span>
          <h2 className="v-h2 mt-5">
            Let&rsquo;s talk.<em>Start with a short message.</em>
          </h2>
          <p className="v-lede mt-6 max-w-[400px]">
            The fastest way to reach me is email. Tell me what you are building and where it hurts.
          </p>

          <div className="mt-8 flex max-w-[440px] items-center gap-2 rounded-full bg-panel p-1.5 pl-5 shadow-[0_0_0_1px_rgba(255,255,255,0.08)]">
            <span className="min-w-0 flex-1 truncate font-mono text-[13.5px] text-ink">{EMAIL}</span>
            <button type="button" onClick={copy} className="v-btn v-btn--sm !h-[36px] shrink-0">
              <img src={iconCopy} alt="" className="size-3.5" />
              {copied ? 'Copied!' : 'Copy'}
            </button>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <Pill href="https://www.linkedin.com/in/jahan-amir/" icon={iconLinkedin} target="_blank" rel="noreferrer">
              LinkedIn
            </Pill>
            <Pill href="https://github.com/Its-jahan" icon={iconGithub} target="_blank" rel="noreferrer">
              GitHub
            </Pill>
            <a
              href="https://calendly.com/apply-jahan/30min"
              target="_blank"
              rel="noreferrer"
              className="flex h-[38px] items-center gap-2 rounded-full px-4 text-[13.5px] font-medium text-vio-l transition-colors hover:text-white"
            >
              Or book a call <Arrow size={12} />
            </a>
          </div>
        </Reveal>

        <Reveal delay={140}>
          <ChatPanel />
        </Reveal>
      </div>
    </Section>
  )
}
