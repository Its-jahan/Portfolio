import { useEffect } from 'react'
import Stats from './v2/Stats'
import SelectedWork from './v2/SelectedWork'
import Details from './v2/Details'
import Process from './v2/Process'
import Services from './Services'
import Experience from './v2/Experience'
import Testimonial from './Testimonial'
import ContactChat from './ContactChat'
import Faq from './Faq'
import Footer from './Footer'

/* Everything on the home page below the hero. It is its own chunk: the hero's script runs first and
   this loads alongside, rendered long before the light has landed and anyone can scroll. */

/* endless animations pause while their section is off screen, so the page stops drawing frames for
   things nobody can see */
function usePauseOffscreen() {
  useEffect(() => {
    let io
    const raf = requestAnimationFrame(() => {
      io = new IntersectionObserver(
        (es) => es.forEach((e) => e.target.toggleAttribute('data-off', !e.isIntersecting)),
        { rootMargin: '150px 0px' },
      )
      document.querySelectorAll('main > *, body footer').forEach((el) => io.observe(el))
      // a link to a section (/#work) lands there now that the section exists
      const id = window.location.hash.slice(1)
      if (id) document.getElementById(id)?.scrollIntoView()
    })
    return () => {
      cancelAnimationFrame(raf)
      io?.disconnect()
    }
  }, [])
}

export default function HomeRest() {
  usePauseOffscreen()
  return (
    <>
      <Stats />
      <SelectedWork />
      <Details />
      <Process />
      <Services />
      <Experience />
      <Testimonial />
      <ContactChat />
      <Faq />
    </>
  )
}

export { Footer as HomeFooter }
