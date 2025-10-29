"use client"

import { useEffect, useState } from "react"
import { Trophy } from "lucide-react"

interface SplashScreenProps {
  onComplete: () => void
}

export function SplashScreen({ onComplete }: SplashScreenProps) {
  const [isVisible, setIsVisible] = useState(true)

  useEffect(() => {
    const audio = new Audio("/sounds/whistle.mp3")
    audio.volume = 0.3
    audio.play().catch(() => {
      // Ignore autoplay errors
      console.log("[v0] Autoplay prevented by browser")
    })

    const timer = setTimeout(() => {
      setIsVisible(false)
      setTimeout(onComplete, 500) // Wait for fade out animation
    }, 3000)

    return () => clearTimeout(timer)
  }, [onComplete])

  if (!isVisible) {
    return <div className="fixed inset-0 bg-background z-50 animate-out fade-out duration-500 pointer-events-none" />
  }

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-background via-background to-primary/10 z-50 flex items-center justify-center">
      <div className="text-center space-y-6 animate-in fade-in zoom-in duration-700">
        <div className="relative">
          <div className="absolute inset-0 bg-primary/20 rounded-full blur-3xl animate-pulse" />
          <div className="relative bg-primary rounded-full p-8 animate-bounce">
            <Trophy className="h-24 w-24 text-primary-foreground" />
          </div>
        </div>

        <div className="space-y-2 animate-in slide-in-from-bottom duration-1000 delay-300">
          <h1 className="text-5xl font-bold text-balance bg-gradient-to-r from-primary via-primary/80 to-primary bg-clip-text text-transparent">
            DataFut
          </h1>
          <p className="text-lg text-muted-foreground animate-in fade-in duration-1000 delay-500">
            Seu portal completo de estatísticas de futebol
          </p>
        </div>

        <div className="flex justify-center gap-2 animate-in fade-in duration-1000 delay-700">
          <div className="h-2 w-2 bg-primary rounded-full animate-bounce [animation-delay:-0.3s]" />
          <div className="h-2 w-2 bg-primary rounded-full animate-bounce [animation-delay:-0.15s]" />
          <div className="h-2 w-2 bg-primary rounded-full animate-bounce" />
        </div>
      </div>
    </div>
  )
}
