"use client"

import { useEffect, useState } from "react"
import { Card } from "@/components/ui/card"
import { Loader2, AlertCircle } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"

interface Standing {
  position: number
  team: { id: number; name: string; crest?: string }
  playedGames: number
  won: number
  draw: number
  lost: number
  points: number
  goalsFor: number
  goalsAgainst: number
  goalDifference: number
}

interface StandingGroup {
  stage: string
  type: string
  group?: string
  table: Standing[]
}

export function StandingsTable({ code, stage = "current" }: { code: string; stage?: string }) {
  const [standingsGroups, setStandingsGroups] = useState<StandingGroup[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchStandings() {
      if (!code || code === "undefined") {
        setError("Código da competição inválido")
        setLoading(false)
        return
      }

      setLoading(true)
      try {
        const url = stage && stage !== "current" ? `/api/standings/${code}?stage=${stage}` : `/api/standings/${code}`

        const response = await fetch(url)
        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.error || "Erro ao buscar classificação")
        }

        const filteredStandings =
          data.standings?.map((group: StandingGroup) => ({
            ...group,
            table: group.table?.filter((standing) => standing.team?.name && standing.team?.id) || [],
          })) || []

        setStandingsGroups(filteredStandings)
        setError(null)
      } catch (err) {
        console.error("[v0] Erro ao buscar classificação:", err)
        setError(err instanceof Error ? err.message : "Erro desconhecido")
      } finally {
        setLoading(false)
      }
    }

    fetchStandings()
  }, [code, stage])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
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

  const hasValidData = standingsGroups.some((group) => group.table && group.table.length > 0)

  if (!hasValidData) {
    return (
      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          Dados não disponíveis para esta fase. Selecione outra fase ou verifique se a competição já iniciou esta etapa.
        </AlertDescription>
      </Alert>
    )
  }

  return (
    <div className="space-y-6">
      {standingsGroups.map((group, groupIndex) => {
        if (!group.table || group.table.length === 0) {
          return null
        }

        return (
          <div key={`${group.stage}-${group.group || groupIndex}`} className="space-y-3">
            {group.group && <h3 className="text-xl font-bold text-primary">{group.group}</h3>}

            <Card className="overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-secondary">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-semibold">#</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold">Time</th>
                      <th className="px-4 py-3 text-center text-sm font-semibold">J</th>
                      <th className="px-4 py-3 text-center text-sm font-semibold">V</th>
                      <th className="px-4 py-3 text-center text-sm font-semibold">E</th>
                      <th className="px-4 py-3 text-center text-sm font-semibold">D</th>
                      <th className="px-4 py-3 text-center text-sm font-semibold">GP</th>
                      <th className="px-4 py-3 text-center text-sm font-semibold">GC</th>
                      <th className="px-4 py-3 text-center text-sm font-semibold">SG</th>
                      <th className="px-4 py-3 text-center text-sm font-semibold">PTS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {group.table.map((standing) => (
                      <tr key={standing.team.id} className="hover:bg-secondary/50 transition-colors">
                        <td className="px-4 py-3">
                          <span className="font-bold text-primary">{standing.position}</span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            {standing.team.crest && (
                              <img
                                src={standing.team.crest || "/placeholder.svg"}
                                alt={standing.team.name}
                                className="h-6 w-6 object-contain"
                              />
                            )}
                            <span className="font-medium text-sm">{standing.team.name}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-center text-sm">{standing.playedGames}</td>
                        <td className="px-4 py-3 text-center text-sm">{standing.won}</td>
                        <td className="px-4 py-3 text-center text-sm">{standing.draw}</td>
                        <td className="px-4 py-3 text-center text-sm">{standing.lost}</td>
                        <td className="px-4 py-3 text-center text-sm">{standing.goalsFor}</td>
                        <td className="px-4 py-3 text-center text-sm">{standing.goalsAgainst}</td>
                        <td className="px-4 py-3 text-center text-sm">{standing.goalDifference}</td>
                        <td className="px-4 py-3 text-center">
                          <span className="font-bold text-lg text-primary">{standing.points}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        )
      })}
    </div>
  )
}
