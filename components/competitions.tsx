"use client"

import { useEffect, useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, Trophy, AlertCircle } from "lucide-react"
import Link from "next/link"

interface Competition {
  id: number
  name: string
  code: string
  emblem?: string
  area: { name: string }
  currentSeason?: { startDate: string; endDate: string }
}

export function Competitions() {
  const [competitions, setCompetitions] = useState<Competition[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchCompetitions() {
      try {
        console.log("[v0] Buscando competições...")
        const response = await fetch("/api/competitions")
        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.error || "Erro ao buscar competições")
        }

        setCompetitions(data.competitions || [])
        setError(null)
      } catch (err) {
        console.error("[v0] Erro ao buscar competições:", err)
        setError(err instanceof Error ? err.message : "Erro desconhecido")
      } finally {
        setLoading(false)
      }
    }

    fetchCompetitions()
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
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    )
  }

  if (competitions.length === 0) {
    return (
      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>Nenhuma competição disponível no momento.</AlertDescription>
      </Alert>
    )
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {competitions.map((competition) => (
        <Card key={competition.id} className="p-6 hover:border-primary transition-colors">
          <div className="flex flex-col items-center text-center space-y-4">
            {competition.emblem ? (
              <img
                src={competition.emblem || "/placeholder.svg"}
                alt={competition.name}
                className="h-16 w-16 object-contain"
              />
            ) : (
              <div className="h-16 w-16 rounded-full bg-secondary flex items-center justify-center">
                <Trophy className="h-8 w-8 text-primary" />
              </div>
            )}

            <div className="space-y-1">
              <h3 className="font-bold text-sm text-balance">{competition.name}</h3>
              <p className="text-xs text-muted-foreground">{competition.area.name}</p>
            </div>

            <Link href={`/competition/${competition.code}`} className="w-full">
              <Button
                variant="outline"
                size="sm"
                className="w-full bg-transparent transition-all duration-300 hover:scale-105 hover:bg-primary hover:text-primary-foreground active:scale-95"
              >
                Ver Tabela
              </Button>
            </Link>
          </div>
        </Card>
      ))}
    </div>
  )
}
