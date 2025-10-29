"use client"

import { useEffect, useState } from "react"
import { Card } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, AlertCircle, Calendar, MapPin, Globe, Users, Trophy } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { TeamCalendar } from "./team-calendar"

interface Team {
  id: number
  name: string
  shortName: string
  tla: string
  crest?: string
  founded: number
  venue: string
  website: string
  clubColors: string
  address: string
}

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

interface Standing {
  position: number
  team: {
    id: number
    name: string
    crest?: string
  }
  playedGames: number
  won: number
  draw: number
  lost: number
  points: number
  goalsFor: number
  goalsAgainst: number
  goalDifference: number
}

interface TeamDetailsProps {
  teamId: string
}

export function TeamDetails({ teamId }: TeamDetailsProps) {
  const [team, setTeam] = useState<Team | null>(null)
  const [upcomingMatches, setUpcomingMatches] = useState<Match[]>([])
  const [pastMatches, setPastMatches] = useState<Match[]>([])
  const [standing, setStanding] = useState<Standing | null>(null)
  const [competition, setCompetition] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [calendarOpen, setCalendarOpen] = useState(false)

  useEffect(() => {
    async function fetchTeamData() {
      try {
        console.log("[v0] Buscando dados do time:", teamId)

        const [teamResponse, upcomingResponse, pastResponse, standingsResponse] = await Promise.all([
          fetch(`/api/team/${teamId}`),
          fetch(`/api/team/${teamId}/matches?status=SCHEDULED`),
          fetch(`/api/team/${teamId}/matches?status=FINISHED`),
          fetch(`/api/team/${teamId}/standings`),
        ])

        if (!teamResponse.ok) {
          const data = await teamResponse.json()
          throw new Error(data.error || "Erro ao buscar dados do time")
        }

        const teamData = await teamResponse.json()
        setTeam(teamData.team)

        if (upcomingResponse.ok) {
          const upcomingData = await upcomingResponse.json()
          // Pegar apenas os 3 próximos jogos
          setUpcomingMatches((upcomingData.matches || []).slice(0, 3))
        }

        if (pastResponse.ok) {
          const pastData = await pastResponse.json()
          // Pegar apenas os 3 últimos jogos (ordenar por data decrescente)
          const sortedPast = (pastData.matches || []).sort(
            (a: Match, b: Match) => new Date(b.utcDate).getTime() - new Date(a.utcDate).getTime(),
          )
          setPastMatches(sortedPast.slice(0, 3))
        }

        if (standingsResponse.ok) {
          const standingsData = await standingsResponse.json()
          setStanding(standingsData.standing)
          setCompetition(standingsData.competition)
        }

        console.log("[v0] Dados do time carregados")
      } catch (err) {
        console.error("[v0] Erro ao buscar dados do time:", err)
        setError(err instanceof Error ? err.message : "Erro ao carregar dados do time")
      } finally {
        setLoading(false)
      }
    }

    fetchTeamData()
  }, [teamId])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (error || !team) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>{error || "Time não encontrado"}</AlertDescription>
      </Alert>
    )
  }

  const renderMatch = (match: Match) => (
    <Card key={match.id} className="p-4 hover:border-primary transition-colors">
      <div className="flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-3 flex-1">
          {match.homeTeam.crest && (
            <img
              src={match.homeTeam.crest || "/placeholder.svg"}
              alt={match.homeTeam.name}
              className="h-10 w-10 object-contain"
            />
          )}
          <div className="text-center md:text-left">
            <p className="font-semibold text-sm">{match.homeTeam.name}</p>
          </div>
        </div>

        <div className="text-center">
          {match.status === "FINISHED" ? (
            <div className="text-xl font-bold">
              {match.score.fullTime.home} - {match.score.fullTime.away}
            </div>
          ) : (
            <div>
              <p className="text-sm font-medium">VS</p>
              <p className="text-xs text-muted-foreground">
                {new Date(match.utcDate).toLocaleDateString("pt-BR", {
                  day: "2-digit",
                  month: "2-digit",
                })}
              </p>
              <p className="text-xs text-muted-foreground">
                {new Date(match.utcDate).toLocaleTimeString("pt-BR", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            </div>
          )}
        </div>

        <div className="flex items-center gap-3 flex-1 justify-end">
          <div className="text-center md:text-right">
            <p className="font-semibold text-sm">{match.awayTeam.name}</p>
          </div>
          {match.awayTeam.crest && (
            <img
              src={match.awayTeam.crest || "/placeholder.svg"}
              alt={match.awayTeam.name}
              className="h-10 w-10 object-contain"
            />
          )}
        </div>
      </div>

      <div className="mt-3 pt-3 border-t border-border flex items-center justify-center gap-2">
        {match.competition.emblem && (
          <img
            src={match.competition.emblem || "/placeholder.svg"}
            alt={match.competition.name}
            className="h-4 w-4 object-contain"
          />
        )}
        <p className="text-xs text-muted-foreground">{match.competition.name}</p>
      </div>
    </Card>
  )

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Cabeçalho do Time */}
      <Card className="p-8">
        <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
          {team.crest && (
            <div className="animate-scale-in">
              <img src={team.crest || "/placeholder.svg"} alt={team.name} className="h-32 w-32 object-contain" />
            </div>
          )}

          <div className="flex-1 text-center md:text-left space-y-4">
            <div>
              <h1 className="text-4xl font-bold text-balance mb-2">{team.name}</h1>
              <div className="flex flex-wrap gap-2 justify-center md:justify-start">
                <Badge variant="secondary">{team.tla}</Badge>
                {team.clubColors && <Badge variant="outline">{team.clubColors}</Badge>}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              {team.founded && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  <span>Fundado em {team.founded}</span>
                </div>
              )}

              {team.venue && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <MapPin className="h-4 w-4" />
                  <span>{team.venue}</span>
                </div>
              )}

              {team.address && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Users className="h-4 w-4" />
                  <span>{team.address}</span>
                </div>
              )}

              {team.website && (
                <div className="flex items-center gap-2">
                  <Globe className="h-4 w-4 text-muted-foreground" />
                  <a
                    href={team.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline"
                  >
                    Site oficial
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      </Card>

      {standing && competition && (
        <Card className="p-6 bg-gradient-to-r from-primary/10 to-primary/5">
          <div className="flex items-center gap-4">
            <Trophy className="h-8 w-8 text-primary" />
            <div className="flex-1">
              <h3 className="text-lg font-bold mb-1">{competition.name}</h3>
              <div className="flex flex-wrap gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Posição: </span>
                  <span className="font-bold text-primary text-xl">{standing.position}º</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Pontos: </span>
                  <span className="font-bold">{standing.points}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Jogos: </span>
                  <span className="font-bold">{standing.playedGames}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">V/E/D: </span>
                  <span className="font-bold">
                    {standing.won}/{standing.draw}/{standing.lost}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground">Saldo: </span>
                  <span
                    className={`font-bold ${standing.goalDifference > 0 ? "text-green-500" : standing.goalDifference < 0 ? "text-red-500" : ""}`}
                  >
                    {standing.goalDifference > 0 ? "+" : ""}
                    {standing.goalDifference}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </Card>
      )}

      <div>
        <h2 className="text-2xl font-bold mb-4">Últimos Jogos</h2>

        {pastMatches.length === 0 ? (
          <Card className="p-8 text-center">
            <p className="text-muted-foreground">Nenhum jogo recente encontrado</p>
          </Card>
        ) : (
          <div className="space-y-3">{pastMatches.map(renderMatch)}</div>
        )}
      </div>

      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold">Próximos Jogos</h2>
          <Button onClick={() => setCalendarOpen(true)} variant="outline" size="sm">
            <Calendar className="h-4 w-4 mr-2" />
            Ver Calendário Completo
          </Button>
        </div>

        {upcomingMatches.length === 0 ? (
          <Card className="p-8 text-center">
            <p className="text-muted-foreground">Nenhum jogo agendado no momento</p>
          </Card>
        ) : (
          <div className="space-y-3">{upcomingMatches.map(renderMatch)}</div>
        )}
      </div>

      <TeamCalendar teamId={teamId} teamName={team.name} open={calendarOpen} onOpenChange={setCalendarOpen} />
    </div>
  )
}
