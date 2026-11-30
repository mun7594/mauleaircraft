import { Hero } from './hero/Hero'
import { Specification } from './specs/Specification'
import { Airframe } from './airframe/Airframe'
import { AirframeStatement } from './airframe/AirframeStatement'
import { Avionics } from './avionics/Avionics'
import { Contact } from './contact/Contact'
import { Footer } from './contact/Footer'

export default function App() {
  return (
    <main>
      <Hero />
      <Specification />
      <Airframe />
      <AirframeStatement />
      <Avionics />
      <Contact />
      <Footer />
    </main>
  )
}
