import { useState } from 'react'
import { LocaleProvider, useLocale, ui } from './i18n'
import { Navbar } from './components/Navbar'
import { Hero } from './components/Hero'
import { ChapterOverview } from './components/ChapterOverview'
import { LayerExplorer } from './components/LayerExplorer'
import { EncapsulationLab } from './components/EncapsulationLab'
import { TcpIpSection } from './components/TcpIpSection'
import { KnowledgeCheck } from './components/KnowledgeCheck'
import { Footer } from './components/Footer'
import { ShareDialog } from './components/ShareDialog'

export default function App() {
  return (
    <LocaleProvider>
      <Shell />
    </LocaleProvider>
  )
}

function Shell() {
  const { t } = useLocale()
  const [shareOpen, setShareOpen] = useState(false)

  return (
    <div id="top" className="relative min-h-screen bg-ink">
      <a
        href="#hero"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:rounded-lg focus:border focus:border-sand/40 focus:bg-surface focus:px-4 focus:py-2 focus:text-sm focus:text-cream"
      >
        {t(ui.skip)}
      </a>

      <Navbar onShare={() => setShareOpen(true)} />

      <main>
        <Hero />
        <ChapterOverview />
        <LayerExplorer />
        <EncapsulationLab />
        <TcpIpSection />
        <KnowledgeCheck />
      </main>

      <Footer onShare={() => setShareOpen(true)} />
      <ShareDialog open={shareOpen} onClose={() => setShareOpen(false)} />
    </div>
  )
}
