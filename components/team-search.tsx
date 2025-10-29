"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, Search, AlertCircle } from "lucide-react"
import { useRouter } from "next/navigation"

interface Team {
  id: number
  name: string
  shortName: string
  crest?: string
  founded: number
  venue: string
  website: string
}

interface Competition {
  id: number
  name: string
  code: string
}

export function TeamSearch() {
  const [query, setQuery] = useState("")
  const [teams, setTeams] = useState<Team[]>([])
  const [competitions, setCompetitions] = useState<Competition[]>([])
  const [selectedCompetition, setSelectedCompetition] = useState<string>("")
  const [loading, setLoading] = useState(false)
  const [loadingCompetitions, setLoadingCompetitions] = useState(true)
  const [searched, setSearched] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  useEffect(() => {
    async function fetchCompetitions() {
      try {
        console.log("[v0] Buscando competições disponíveis...")
        const response = await fetch("/api/competitions")
        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.error || "Erro ao buscar competições")
        }

        setCompetitions(data.competitions || [])
        console.log("[v0] Competições carregadas:", data.competitions?.length)
      } catch (err) {
        console.error("[v0] Erro ao buscar competições:", err)
        setError(err instanceof Error ? err.message : "Erro ao carregar competições")
      } finally {
        setLoadingCompetitions(false)
      }
    }

    fetchCompetitions()
  }, [])

  async function handleSearch() {
    if (!query.trim() || !selectedCompetition) return

    setLoading(true)
    setSearched(true)
    setError(null)

    try {
      console.log("[v0] Buscando times da competição:", selectedCompetition)
      const response = await fetch(`/api/teams?search=${encodeURIComponent(query)}&competition=${selectedCompetition}`)

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || "Erro ao buscar times")
      }

      const data = await response.json()
      console.log("[v0] Times encontrados:", data.teams?.length)
      setTeams(data.teams || [])
    } catch (err) {
      console.error("[v0] Erro ao buscar times:", err)
      setError(err instanceof Error ? err.message : "Erro ao buscar times")
      setTeams([])
    } finally {
      setLoading(false)
    }
  }

  function handleTeamClick(teamId: number) {
    router.push(`/team/${teamId}`)
  }

  if (loadingCompetitions) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (error && competitions.length === 0) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    )
  }

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <div>
          <label className="text-sm font-medium mb-2 block">Selecione uma competição</label>
          <Select value={selectedCompetition} onValueChange={setSelectedCompetition}>
            <SelectTrigger>
              <SelectValue placeholder="Escolha uma competição..." />
            </SelectTrigger>
            <SelectContent>
              {competitions.map((comp) => (
                <SelectItem key={comp.code} value={comp.code}>
                  {comp.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex gap-2">
          <Input
            placeholder="Digite o nome do time..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            className="flex-1"
            disabled={!selectedCompetition}
          />
          <Button onClick={handleSearch} disabled={loading || !selectedCompetition || !query.trim()}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
          </Button>
        </div>

        {!selectedCompetition && (
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>Selecione uma competição para buscar times.</AlertDescription>
          </Alert>
        )}
      </div>

      {loading && (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      )}

      {error && searched && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {!loading && searched && teams.length === 0 && !error && (
        <Card className="p-8 text-center">
          <p className="text-muted-foreground">Nenhum time encontrado</p>
        </Card>
      )}

      {!loading && teams.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {teams.map((team) => (
            <Card
              key={team.id}
              className="p-6 hover:border-primary transition-all cursor-pointer hover:shadow-lg"
              onClick={() => handleTeamClick(team.id)}
            >
              <div className="flex flex-col items-center text-center space-y-4">
                {team.crest && (
                  <img src={team.crest || "/placeholder.svg"} alt={team.name} className="h-20 w-20 object-contain" />
                )}

                <div className="space-y-2">
                  <h3 className="font-bold text-balance">{team.name}</h3>
                  <div className="text-xs text-muted-foreground space-y-1">
                    {team.founded && <p>Fundado: {team.founded}</p>}
                    {team.venue && <p>Estádio: {team.venue}</p>}
                  </div>
                </div>

                <Button variant="outline" size="sm" className="w-full bg-transparent">
                  Ver detalhes
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
