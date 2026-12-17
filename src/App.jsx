import Navigation from './components/Navigation'
import Hero from './components/Hero'
import Stats from './components/v2/Stats'
import SelectedWork from './components/v2/SelectedWork'
import Details from './components/v2/Details'
import Process from './components/v2/Process'
import Services from './components/Services'
import Experience from './components/v2/Experience'
import Testimonial from './components/Testimonial'
import ContactChat from './components/ContactChat'
import Faq from './components/Faq'
import Footer from './components/Footer'
import Works from './pages/Works'
import WorkDetail from './pages/WorkDetail'

function Home() {
  return (
    <div className="relative min-h-screen overflow-x-clip">
      <Navigation />
      <main className="v-frame">
        <Hero />
        <Stats />
        <SelectedWork />
        <Details />
        <Process />
        <Services />
        <Experience />
        <Testimonial />
        <ContactChat />
        <Faq />
      </main>
      <Footer />
    </div>
  )
}

export default function App() {
  // lightweight path routing (vercel.json rewrites all paths to index.html)
  const path = typeof window !== 'undefined' ? window.location.pathname : '/'
  if (path === '/works') return <Works />
  if (path.startsWith('/works/')) return <WorkDetail />
  return <Home />
}
