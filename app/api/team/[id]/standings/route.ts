import { type NextRequest, NextResponse } from "next/server"

const BASE_URL = "https://api.football-data.org/v4"

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  if (!id) {
    return NextResponse.json({ error: "ID do time não fornecido" }, { status: 400 })
  }

  const apiKey = process.env.FOOTBALL_DATA_API_KEY

  if (!apiKey) {
    console.error("[v0] API key não configurada")
    return NextResponse.json(
      { error: "API key não configurada. Adicione FOOTBALL_DATA_API_KEY nas variáveis de ambiente." },
      { status: 500 },
    )
  }

  try {
    console.log(`[v0] Buscando posição do time ID: ${id}`)

    // Primeiro buscar os dados do time para obter as competições
    const teamResponse = await fetch(`${BASE_URL}/teams/${id}`, {
      headers: {
        "X-Auth-Token": apiKey,
      },
      next: { revalidate: 3600 },
    })

    if (!teamResponse.ok) {
      throw new Error("Erro ao buscar dados do time")
    }

    const teamData = await teamResponse.json()

    // Buscar a primeira competição ativa do time
    if (teamData.runningCompetitions && teamData.runningCompetitions.length > 0) {
      const competitionCode = teamData.runningCompetitions[0].code

      const standingsResponse = await fetch(`${BASE_URL}/competitions/${competitionCode}/standings`, {
        headers: {
          "X-Auth-Token": apiKey,
        },
        next: { revalidate: 3600 },
      })

      if (standingsResponse.ok) {
        const standingsData = await standingsResponse.json()

        // Encontrar a posição do time na tabela
        if (standingsData.standings && standingsData.standings.length > 0) {
          const table = standingsData.standings[0].table
          const teamStanding = table.find((entry: any) => entry.team.id === Number.parseInt(id))

          if (teamStanding) {
            console.log(`[v0] Posição encontrada: ${teamStanding.position}`)
            return NextResponse.json({
              standing: teamStanding,
              competition: teamData.runningCompetitions[0],
            })
          }
        }
      }
    }

    return NextResponse.json({ standing: null, competition: null })
  } catch (error) {
    console.error("[v0] Erro ao buscar posição do time:", error)
    return NextResponse.json({ standing: null, competition: null })
  }
}
