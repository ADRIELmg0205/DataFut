"use client"

import { useState } from "react"
import { Header } from "@/components/header"
import { LiveMatches } from "@/components/live-matches"
import { Competitions } from "@/components/competitions"
import { SplashScreen } from "@/components/splash-screen"

export default function Home() {
  const [showSplash, setShowSplash] = useState(true)

  if (showSplash) {
    return <SplashScreen onComplete={() => setShowSplash(false)} />
  }

  return (
    <div className="min-h-screen bg-background animate-in fade-in duration-700">
      <Header />
      <main className="container mx-auto px-4 py-8 space-y-12">
        <section>
          <h2 className="text-3xl font-bold mb-6 text-balance">Jogos ao Vivo</h2>
          <LiveMatches />
        </section>

        <section>
          <h2 className="text-3xl font-bold mb-6 text-balance">Competições</h2>
          <Competitions />
        </section>
      </main>
    </div>
  )
}
