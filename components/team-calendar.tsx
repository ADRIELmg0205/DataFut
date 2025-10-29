"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Loader2, AlertCircle } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"

interface Match {
  id: number
  utcDate: string
  status: string
  homeTeam: {
    id: number
    name: string
    crest?: string
  }
  awayTeam: {
    id: number
    name: string
    crest?: string
  }
  score: {
    fullTime: {
      home: number | null
      away: number | null
    }
  }
  competition: {
    name: string
    emblem?: string
  }
}

interface TeamCalendarProps {
  teamId: string
  teamName: string
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function TeamCalendar({ teamId, teamName, open, onOpenChange }: TeamCalendarProps) {
  const [matches, setMatches] = useState<Match[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (open) {
      fetchAllMatches()
    }
  }, [open, teamId])

  async function fetchAllMatches() {
    try {
      setLoading(true)
      setError(null)
      console.log("[v0] Buscando todos os jogos do time:", teamId)

      const response = await fetch(`/api/team/${teamId}/matches?status=ALL`)

      if (!response.ok) {
        throw new Error("Erro ao buscar jogos")
      }

      const data = await response.json()

      // Filtrar jogos do ano atual e ordenar por data
      const currentYear = new Date().getFullYear()
      const currentYearMatches = data.matches.filter((match: Match) => {
        const matchYear = new Date(match.utcDate).getFullYear()
        return matchYear === currentYear
      })

      // Ordenar por data
      currentYearMatches.sort((a: Match, b: Match) => new Date(a.utcDate).getTime() - new Date(b.utcDate).getTime())

      setMatches(currentYearMatches)
      console.log("[v0] Jogos do ano atual carregados:", currentYearMatches.length)
    } catch (err) {
      console.error("[v0] Erro ao buscar jogos:", err)
      setError(err instanceof Error ? err.message : "Erro ao carregar jogos")
    } finally {
      setLoading(false)
    }
  }

  const getMatchStatus = (match: Match) => {
    if (match.status === "FINISHED") {
      return "Finalizado"
    } else if (match.status === "IN_PLAY") {
      return "Ao vivo"
    } else if (match.status === "SCHEDULED") {
      return "Agendado"
    }
    return match.status
  }

  const getMatchResult = (match: Match, teamId: string) => {
    if (match.status !== "FINISHED") return null

    const isHome = match.homeTeam.id === Number.parseInt(teamId)
    const teamScore = isHome ? match.score.fullTime.home : match.score.fullTime.away
    const opponentScore = isHome ? match.score.fullTime.away : match.score.fullTime.home

    if (teamScore === null || opponentScore === null) return null

    if (teamScore > opponentScore) return "Vitória"
    if (teamScore < opponentScore) return "Derrota"
    return "Empate"
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">
            Calendário de {teamName} - {new Date().getFullYear()}
          </DialogTitle>
        </DialogHeader>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : error ? (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : matches.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">Nenhum jogo encontrado para o ano atual</div>
        ) : (
          <div className="space-y-3">
            {matches.map((match) => {
              const result = getMatchResult(match, teamId)
              const isHome = match.homeTeam.id === Number.parseInt(teamId)

              return (
                <Card key={match.id} className="p-4 hover:border-primary transition-colors">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant={match.status === "FINISHED" ? "secondary" : "default"}>
                          {getMatchStatus(match)}
                        </Badge>
                        {result && (
                          <Badge
                            variant={
                              result === "Vitória" ? "default" : result === "Derrota" ? "destructive" : "secondary"
                            }
                          >
                            {result}
                          </Badge>
                        )}
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2 flex-1">
                          {match.homeTeam.crest && (
                            <img
                              src={match.homeTeam.crest || "/placeholder.svg"}
                              alt={match.homeTeam.name}
                              className="h-8 w-8 object-contain"
                            />
                          )}
                          <span className={`text-sm ${isHome ? "font-bold" : ""}`}>{match.homeTeam.name}</span>
                        </div>

                        <div className="text-center px-4">
                          {match.status === "FINISHED" ? (
                            <span className="text-lg font-bold">
                              {match.score.fullTime.home} - {match.score.fullTime.away}
                            </span>
                          ) : (
                            <span className="text-sm text-muted-foreground">vs</span>
                          )}
                        </div>

                        <div className="flex items-center gap-2 flex-1 justify-end">
                          <span className={`text-sm ${!isHome ? "font-bold" : ""}`}>{match.awayTeam.name}</span>
                          {match.awayTeam.crest && (
                            <img
                              src={match.awayTeam.crest || "/placeholder.svg"}
                              alt={match.awayTeam.name}
                              className="h-8 w-8 object-contain"
                            />
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                        <span>
                          {new Date(match.utcDate).toLocaleDateString("pt-BR", {
                            day: "2-digit",
                            month: "long",
                            year: "numeric",
                          })}
                        </span>
                        <span>
                          {new Date(match.utcDate).toLocaleTimeString("pt-BR", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                        <span>{match.competition.name}</span>
                      </div>
                    </div>
                  </div>
                </Card>
              )
            })}
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
