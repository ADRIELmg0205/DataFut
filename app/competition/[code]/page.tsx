"use client"

import { useState, useEffect } from "react"
import { StandingsTable } from "@/components/standings-table"
import { KnockoutBracket } from "@/components/knockout-bracket"
import { Header } from "@/components/header"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Loader2 } from "lucide-react"
import Link from "next/link"
import { useParams } from "next/navigation"

interface Competition {
  name: string
  emblem?: string
}

export default function CompetitionPage() {
  const params = useParams()
  const code = params.code as string

  const [showContent, setShowContent] = useState(false)
  const [competition, setCompetition] = useState<Competition | null>(null)
  const [loading, setLoading] = useState(true)

  const hasMultipleStages = ["CL", "CLI", "EC"].includes(code)
  const [selectedStage, setSelectedStage] = useState<string>(hasMultipleStages ? "GROUP_STAGE" : "TOTAL")

  useEffect(() => {
    async function fetchCompetition() {
      try {
        const response = await fetch("/api/competitions")
        const data = await response.json()

        if (response.ok && data.competitions) {
          const comp = data.competitions.find((c: { code: string }) => c.code === code)
          if (comp) {
            setCompetition({ name: comp.name, emblem: comp.emblem })

            setTimeout(() => setShowContent(true), 100)

            const audio = new Audio("/sounds/crowd-cheer.mp3")
            audio.volume = 0.3
            audio.play().catch(() => {})
          }
        }
      } catch (error) {
        console.error("[v0] Erro ao buscar competição:", error)
      } finally {
        setLoading(false)
      }
    }

    if (code && code !== "undefined") {
      fetchCompetition()
    } else {
      setLoading(false)
    }
  }, [code])

  if (!code || code === "undefined") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Competição não encontrada</p>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  const stages = [
    { value: "GROUP_STAGE", label: "Grupos" },
    { value: "LAST_16", label: "Oitavas" },
    { value: "QUARTER_FINALS", label: "Quartas" },
    { value: "SEMI_FINALS", label: "Semifinais" },
    { value: "FINAL", label: "Final" },
  ]

  const isKnockoutStage = ["LAST_16", "QUARTER_FINALS", "SEMI_FINALS", "FINAL"].includes(selectedStage)

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <Link href="/">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Voltar
            </Button>
          </Link>
        </div>

        {competition && (
          <div
            className={`
              mb-8 flex items-center justify-center gap-6
              transition-all duration-700
              ${showContent ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-4"}
            `}
          >
            {competition.emblem && (
              <div className="relative">
                <div className="absolute inset-0 bg-primary/20 rounded-full blur-xl animate-pulse-glow" />
                <img
                  src={competition.emblem || "/placeholder.svg"}
                  alt={competition.name}
                  className="relative h-20 w-20 object-contain drop-shadow-2xl animate-scale-in"
                />
              </div>
            )}
            <div>
              <h2 className="text-4xl font-bold text-balance bg-gradient-to-r from-primary via-primary/80 to-primary bg-clip-text text-transparent">
                {competition.name}
              </h2>
              <p className="text-sm text-muted-foreground mt-1">
                {isKnockoutStage ? "Fase de Mata-Mata" : "Classificação Oficial"}
              </p>
            </div>
          </div>
        )}

        {hasMultipleStages && (
          <div
            className={`
              mb-6 flex flex-wrap gap-2 justify-center
              transition-all duration-700 delay-150
              ${showContent ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}
            `}
          >
            {stages.map((stage) => (
              <Button
                key={stage.value}
                variant={selectedStage === stage.value ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedStage(stage.value)}
                className="transition-all"
              >
                {stage.label}
              </Button>
            ))}
          </div>
        )}

        <div
          className={`
            transition-all duration-700 delay-300
            ${showContent ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}
          `}
        >
          {isKnockoutStage ? (
            <KnockoutBracket code={code} stage={selectedStage} />
          ) : (
            <StandingsTable code={code} stage={selectedStage} />
          )}
        </div>
      </main>
    </div>
  )
}
