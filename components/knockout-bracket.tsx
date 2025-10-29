"use client"

import { useEffect, useState } from "react"
import { Card } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AlertCircle, Calendar, Clock } from "lucide-react"

interface Team {
  id: number
  name: string
  crest: string
}

interface Match {
  id: number
  utcDate: string
  status: string
  stage: string
  homeTeam: Team
  awayTeam: Team
  score: {
    fullTime: {
      home: number | null
      away: number | null
    }
  }
}

interface KnockoutBracketProps {
  code: string
  stage: string
}

const stageNames: Record<string, string> = {
  LAST_16: "Oitavas de Final",
  QUARTER_FINALS: "Quartas de Final",
  SEMI_FINALS: "Semifinais",
  FINAL: "Final",
}

export function KnockoutBracket({ code, stage }: KnockoutBracketProps) {
  const [matches, setMatches] = useState<Match[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchMatches() {
      setLoading(true)
      setError(null)

      try {
        const url = `/api/matches/${code}?stage=${stage}`
        console.log("[v0] Buscando matches com URL:", url)

        const response = await fetch(url)

        if (!response.ok) {
          throw new Error("Erro ao buscar jogos")
        }

        const data = await response.json()
        console.log("[v0] Matches recebidos:", data.length)

        const filteredMatches = data.filter((match: Match) => match.stage === stage)
        console.log("[v0] Matches filtrados para stage", stage, ":", filteredMatches.length)

        setMatches(filteredMatches)
      } catch (err) {
        console.error("[v0] Erro ao buscar matches:", err)
        setError("Erro ao carregar jogos")
      } finally {
        setLoading(false)
      }
    }

    fetchMatches()
  }, [code, stage])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    )
  }

  if (matches.length === 0) {
    return (
      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          Nenhum jogo disponível para esta fase. Os dados podem não estar disponíveis ainda ou a competição não chegou
          nesta fase.
        </AlertDescription>
      </Alert>
    )
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    })
  }

  const formatTime = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-center bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">
        {stageNames[stage] || stage}
      </h2>

      <div className="grid gap-4 md:grid-cols-2">
        {matches.map((match) => (
          <Card key={match.id} className="p-4 hover:shadow-lg transition-shadow">
            <div className="space-y-4">
              {/* Data e Hora */}
              <div className="flex items-center justify-center gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  <span>{formatDate(match.utcDate)}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  <span>{formatTime(match.utcDate)}</span>
                </div>
              </div>

              {/* Times */}
              <div className="space-y-3">
                {/* Time da Casa */}
                <div className="flex items-center justify-between p-3 bg-secondary/30 rounded-lg">
                  <div className="flex items-center gap-3">
                    <img
                      src={match.homeTeam.crest || "/placeholder.svg?height=32&width=32"}
                      alt={match.homeTeam.name}
                      className="w-8 h-8 object-contain"
                    />
                    <span className="font-semibold">{match.homeTeam.name}</span>
                  </div>
                  {match.score.fullTime.home !== null && (
                    <span className="text-2xl font-bold text-primary">{match.score.fullTime.home}</span>
                  )}
                </div>

                {/* Time Visitante */}
                <div className="flex items-center justify-between p-3 bg-secondary/30 rounded-lg">
                  <div className="flex items-center gap-3">
                    <img
                      src={match.awayTeam.crest || "/placeholder.svg?height=32&width=32"}
                      alt={match.awayTeam.name}
                      className="w-8 h-8 object-contain"
                    />
                    <span className="font-semibold">{match.awayTeam.name}</span>
                  </div>
                  {match.score.fullTime.away !== null && (
                    <span className="text-2xl font-bold text-primary">{match.score.fullTime.away}</span>
                  )}
                </div>
              </div>

              {/* Status */}
              <div className="text-center">
                <span
                  className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
                    match.status === "FINISHED" ? "bg-green-500/20 text-green-400" : "bg-blue-500/20 text-blue-400"
                  }`}
                >
                  {match.status === "FINISHED" ? "Finalizado" : "Agendado"}
                </span>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
