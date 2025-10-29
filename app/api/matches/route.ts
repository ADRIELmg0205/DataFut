import { NextResponse } from "next/server"

const API_KEY = process.env.FOOTBALL_DATA_API_KEY || ""
const BASE_URL = "https://api.football-data.org/v4"

export async function GET() {
  try {
    if (!API_KEY) {
      console.error("[v0] API key não configurada")
      return NextResponse.json(
        { error: "API key não configurada. Adicione FOOTBALL_DATA_API_KEY nas variáveis de ambiente.", matches: [] },
        { status: 500 },
      )
    }

    const today = new Date().toISOString().split("T")[0]

    const response = await fetch(`${BASE_URL}/matches?dateFrom=${today}&dateTo=${today}`, {
      headers: {
        "X-Auth-Token": API_KEY,
      },
      next: { revalidate: 60 },
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      console.error(`[v0] Erro API matches (${response.status}):`, errorData)

      return NextResponse.json(
        {
          error: errorData.message || "Erro ao buscar dados da API",
          matches: [],
        },
        { status: response.status },
      )
    }

    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error("[v0] Erro na API:", error)
    return NextResponse.json({ error: "Erro ao buscar jogos", matches: [] }, { status: 500 })
  }
}
