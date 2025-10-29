import { NextResponse } from "next/server"

const API_KEY = process.env.FOOTBALL_DATA_API_KEY || ""
const BASE_URL = "https://api.football-data.org/v4"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const search = searchParams.get("search")
    const competition = searchParams.get("competition")

    if (!search || !competition) {
      console.log("[v0] Parâmetros faltando - search:", search, "competition:", competition)
      return NextResponse.json({ teams: [] })
    }

    if (!API_KEY) {
      console.error("[v0] API key não configurada")
      return NextResponse.json(
        {
          error: "API key não configurada. Adicione FOOTBALL_DATA_API_KEY nas variáveis de ambiente.",
          teams: [],
        },
        { status: 500 },
      )
    }

    console.log(`[v0] Buscando times da competição ${competition}...`)
    const response = await fetch(`${BASE_URL}/competitions/${competition}/teams`, {
      headers: {
        "X-Auth-Token": API_KEY,
      },
      next: { revalidate: 3600 },
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      console.error(`[v0] Erro API teams (${response.status}):`, errorData)

      return NextResponse.json(
        {
          error: errorData.message || "Erro ao buscar dados da API",
          teams: [],
        },
        { status: response.status },
      )
    }

    const data = await response.json()
    console.log(`[v0] Times recebidos da API:`, data.teams?.length)

    const filteredTeams =
      data.teams?.filter(
        (team: any) =>
          team.name.toLowerCase().includes(search.toLowerCase()) ||
          team.shortName?.toLowerCase().includes(search.toLowerCase()),
      ) || []

    console.log(`[v0] Times após filtro:`, filteredTeams.length)
    return NextResponse.json({ teams: filteredTeams.slice(0, 12) })
  } catch (error) {
    console.error("[v0] Erro na API:", error)
    return NextResponse.json({ error: "Erro ao buscar times", teams: [] }, { status: 500 })
  }
}
