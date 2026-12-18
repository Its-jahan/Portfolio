import { lazy, startTransition, Suspense, useEffect, useState } from 'react'
import Navigation from './components/Navigation'
import Hero from './components/Hero'
/* below the hero, and the works pages, load as their own chunks */
const HomeRest = lazy(() => import('./components/HomeRest'))
const HomeFooter = lazy(() => import('./components/HomeRest').then((m) => ({ default: m.HomeFooter })))
const Works = lazy(() => import('./pages/Works'))
const WorkDetail = lazy(() => import('./pages/WorkDetail'))

function Home() {
  // the rest of the page renders as a transition, in small slices, so it never holds up the hero
  const [rest, setRest] = useState(false)
  useEffect(() => startTransition(() => setRest(true)), [])
  return (
    <div className="relative min-h-screen overflow-x-clip">
      <Navigation />
      <main className="v-frame">
        <Hero />
        <Suspense fallback={<div className="min-h-screen" />}>{rest ? <HomeRest /> : <div className="min-h-screen" />}</Suspense>
      </main>
      <Suspense fallback={null}>{rest && <HomeFooter />}</Suspense>
    </div>
  )
}

export default function App() {
  // lightweight path routing (vercel.json rewrites all paths to index.html)
  const path = typeof window !== 'undefined' ? window.location.pathname : '/'
  if (path === '/works' || path.startsWith('/works/'))
    return (
      <Suspense fallback={<div className="min-h-screen bg-black" />}>{path === '/works' ? <Works /> : <WorkDetail />}</Suspense>
    )
  return <Home />
}
