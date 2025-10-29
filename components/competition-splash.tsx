"use client"

import { useEffect, useState } from "react"
import { Trophy } from "lucide-react"

interface CompetitionSplashProps {
  name: string
  emblem?: string
  onComplete: () => void
}

export function CompetitionSplash({ name, emblem, onComplete }: CompetitionSplashProps) {
  const [isVisible, setIsVisible] = useState(true)

  useEffect(() => {
    const audio = new Audio("/sounds/crowd-cheer.mp3")
    audio.volume = 0.3
    audio.play().catch(() => {
      // Ignore autoplay errors
    })

    const timer = setTimeout(() => {
      setIsVisible(false)
      setTimeout(onComplete, 300) // Reduzido de 500ms para 300ms
    }, 1500) // Reduzido de 3000ms para 1500ms para splash mais rápida

    return () => clearTimeout(timer)
  }, [onComplete])

  if (!isVisible) {
    return null
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-background/95 backdrop-blur-sm animate-fade-in"
      onClick={() => {
        setIsVisible(false)
        setTimeout(onComplete, 300) // Reduzido de 500ms para 300ms
      }}
    >
      <div className="flex flex-col items-center space-y-8 animate-scale-in">
        <div className="relative">
          <div className="absolute inset-0 animate-pulse-glow rounded-full bg-primary/20 blur-3xl" />
          {emblem ? (
            <img
              src={emblem || "/placeholder.svg"}
              alt={name}
              className="relative h-32 w-32 object-contain animate-bounce-slow"
            />
          ) : (
            <div className="relative h-32 w-32 rounded-full bg-gradient-to-br from-primary to-primary/50 flex items-center justify-center animate-bounce-slow">
              <Trophy className="h-16 w-16 text-primary-foreground" />
            </div>
          )}
        </div>

        <div className="text-center space-y-2 animate-slide-up">
          <h1 className="text-4xl md:text-5xl font-bold text-balance bg-gradient-to-r from-primary via-primary/80 to-primary bg-clip-text text-transparent">
            {name}
          </h1>
          <p className="text-sm text-muted-foreground animate-fade-in-delayed">Carregando classificação...</p>
        </div>

        <div className="flex space-x-2">
          <div className="h-3 w-3 rounded-full bg-primary animate-bounce-dot" />
          <div className="h-3 w-3 rounded-full bg-primary animate-bounce-dot animation-delay-200" />
          <div className="h-3 w-3 rounded-full bg-primary animate-bounce-dot animation-delay-400" />
        </div>

        <p className="text-xs text-muted-foreground animate-fade-in-delayed">Clique em qualquer lugar para pular</p>
      </div>
    </div>
  )
}
