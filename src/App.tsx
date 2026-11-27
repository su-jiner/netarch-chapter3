import { useState } from 'react'
import { Navbar } from './components/Navbar'
import { Hero } from './components/Hero'
import { SocialProof } from './components/SocialProof'
import { AssessmentDialog } from './components/AssessmentDialog'
import { ShareDialog } from './components/ShareDialog'

export default function App() {
  const [dialogOpen, setDialogOpen] = useState(false)
  const [shareOpen, setShareOpen] = useState(false)

  const openAssessment = () => {
    setShareOpen(false)
    setDialogOpen(true)
  }

  const openShare = () => {
    setDialogOpen(false)
    setShareOpen(true)
  }

  return (
    <div id="top" className="relative min-h-screen bg-ink">
      <a
        href="#hero"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:rounded-lg focus:border focus:border-sand/40 focus:bg-surface focus:px-4 focus:py-2 focus:text-sm focus:text-cream"
      >
        Skip to content
      </a>

      <Navbar onStart={openAssessment} onShare={openShare} />

      <main>
        <Hero onStart={openAssessment} />
        <SocialProof />
      </main>

      <AssessmentDialog open={dialogOpen} onClose={() => setDialogOpen(false)} />
      <ShareDialog open={shareOpen} onClose={() => setShareOpen(false)} />
    </div>
  )
}
