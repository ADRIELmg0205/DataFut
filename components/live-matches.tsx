"use client"

import { useEffect, useState } from "react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Loader2 } from "lucide-react"

interface Match {
  id: number
  homeTeam: { name: string; crest?: string }
  awayTeam: { name: string; crest?: string }
  score: { fullTime: { home: number | null; away: number | null } }
  status: string
  utcDate: string
  competition: { name: string }
}

export function LiveMatches() {
  const [matches, setMatches] = useState<Match[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchMatches() {
      try {
        const response = await fetch("/api/matches")
        if (!response.ok) throw new Error("Erro ao buscar jogos")
        const data = await response.json()
        setMatches(data.matches || [])
      } catch (err) {
        setError(err instanceof Error ? err.message : "Erro desconhecido")
      } finally {
        setLoading(false)
      }
    }

    fetchMatches()
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (error) {
    return (
      <Card className="p-8 text-center">
        <p className="text-muted-foreground">{error}</p>
        <p className="text-sm text-muted-foreground mt-2">Configure sua API key em FOOTBALL_DATA_API_KEY</p>
      </Card>
    )
  }

  if (matches.length === 0) {
    return (
      <Card className="p-8 text-center">
        <p className="text-muted-foreground">Nenhum jogo ao vivo no momento</p>
      </Card>
    )
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {matches.map((match) => (
        <Card key={match.id} className="p-6 hover:border-primary transition-colors">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Badge variant={match.status === "IN_PLAY" ? "default" : "secondary"}>
                {match.status === "IN_PLAY" ? "AO VIVO" : match.status}
              </Badge>
              <span className="text-xs text-muted-foreground">{match.competition.name}</span>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 flex-1">
                  {match.homeTeam.crest && (
                    <img
                      src={match.homeTeam.crest || "/placeholder.svg"}
                      alt={match.homeTeam.name}
                      className="h-8 w-8 object-contain"
                    />
                  )}
                  <span className="font-medium text-sm">{match.homeTeam.name}</span>
                </div>
                <span className="text-2xl font-bold text-primary">{match.score.fullTime.home ?? "-"}</span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 flex-1">
                  {match.awayTeam.crest && (
                    <img
                      src={match.awayTeam.crest || "/placeholder.svg"}
                      alt={match.awayTeam.name}
                      className="h-8 w-8 object-contain"
                    />
                  )}
                  <span className="font-medium text-sm">{match.awayTeam.name}</span>
                </div>
                <span className="text-2xl font-bold text-primary">{match.score.fullTime.away ?? "-"}</span>
              </div>
            </div>

            <div className="text-xs text-muted-foreground text-center pt-2 border-t border-border">
              {new Date(match.utcDate).toLocaleString("pt-BR")}
            </div>
          </div>
        </Card>
      ))}
    </div>
  )
}
