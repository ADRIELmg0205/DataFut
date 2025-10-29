import { NextResponse } from "next/server"

const API_KEY = process.env.FOOTBALL_DATA_API_KEY || ""
const BASE_URL = "https://api.football-data.org/v4"

const EXCLUDED_COMPETITIONS = ["WC"] // Copa do Mundo com dados incompletos

export async function GET() {
  try {
    if (!API_KEY) {
      console.error("[v0] API key não configurada")
      return NextResponse.json(
        {
          error: "API key não configurada. Adicione FOOTBALL_DATA_API_KEY nas variáveis de ambiente.",
          competitions: [],
        },
        { status: 500 },
      )
    }

    const response = await fetch(`${BASE_URL}/competitions`, {
      headers: {
        "X-Auth-Token": API_KEY,
      },
      next: { revalidate: 3600 },
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      console.error(`[v0] Erro API competitions (${response.status}):`, errorData)

      return NextResponse.json(
        {
          error: errorData.message || "Erro ao buscar dados da API",
          competitions: [],
        },
        { status: response.status },
      )
    }

    const data = await response.json()

    const filteredCompetitions =
      data.competitions?.filter((comp: any) => !EXCLUDED_COMPETITIONS.includes(comp.code)) || []

    return NextResponse.json({ ...data, competitions: filteredCompetitions })
  } catch (error) {
    console.error("[v0] Erro na API:", error)
    return NextResponse.json({ error: "Erro ao buscar competições", competitions: [] }, { status: 500 })
  }
}
