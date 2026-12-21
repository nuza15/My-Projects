import { Boot, Backdrop, Sparkles } from './components/Effects'
import { ChromeDefs } from './components/Cards'
import Hero from './components/Hero'
import Ticker from './components/Ticker'
import Projects from './components/Cards'
import Profile from './components/Profile'
import Achievements from './components/Achievements'
import Contact from './components/Contact'
import Taskbar from './components/Taskbar'

export default function App() {
  return (
    <>
      <ChromeDefs />
      <Backdrop />
      <Boot />
      <Sparkles />
      <main>
        <Hero />
        <Ticker />
        <Projects />
        <Profile />
        <Achievements />
        <Contact />
      </main>
      <Taskbar />
    </>
  )
}
