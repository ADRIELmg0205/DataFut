"use client"

import { useEffect, useState } from "react"
import { Card } from "@/components/ui/card"
import { Loader2 } from "lucide-react"

interface Scorer {
  player: { name: string; nationality: string }
  team: { name: string; crest?: string }
  goals: number
  assists: number | null
}

export function TopScorers() {
  const [scorers, setScorers] = useState<Scorer[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchScorers() {
      try {
        const response = await fetch("/api/scorers")
        if (!response.ok) throw new Error("Erro ao buscar artilheiros")
        const data = await response.json()
        setScorers(data.scorers || [])
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    fetchScorers()
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-secondary">
            <tr>
              <th className="px-6 py-4 text-left text-sm font-semibold">#</th>
              <th className="px-6 py-4 text-left text-sm font-semibold">Jogador</th>
              <th className="px-6 py-4 text-left text-sm font-semibold">Time</th>
              <th className="px-6 py-4 text-center text-sm font-semibold">Gols</th>
              <th className="px-6 py-4 text-center text-sm font-semibold">Assistências</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {scorers.slice(0, 10).map((scorer, index) => (
              <tr key={index} className="hover:bg-secondary/50 transition-colors">
                <td className="px-6 py-4">
                  <span className="font-bold text-primary">{index + 1}</span>
                </td>
                <td className="px-6 py-4">
                  <div>
                    <p className="font-medium">{scorer.player.name}</p>
                    <p className="text-xs text-muted-foreground">{scorer.player.nationality}</p>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    {scorer.team.crest && (
                      <img
                        src={scorer.team.crest || "/placeholder.svg"}
                        alt={scorer.team.name}
                        className="h-6 w-6 object-contain"
                      />
                    )}
                    <span className="text-sm">{scorer.team.name}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-center">
                  <span className="font-bold text-lg text-primary">{scorer.goals}</span>
                </td>
                <td className="px-6 py-4 text-center">
                  <span className="text-muted-foreground">{scorer.assists ?? "-"}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  )
}
