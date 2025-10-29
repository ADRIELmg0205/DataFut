import { NextResponse } from "next/server"

const API_KEY = process.env.FOOTBALL_DATA_API_KEY || ""
const BASE_URL = "https://api.football-data.org/v4"

export async function GET(request: Request, { params }: { params: Promise<{ code: string }> }) {
  try {
    const { code } = await params

    const { searchParams } = new URL(request.url)
    const stage = searchParams.get("stage")

    if (!code || code === "undefined") {
      return NextResponse.json({ error: "Código da competição inválido", standings: [] }, { status: 400 })
    }

    let url = `${BASE_URL}/competitions/${code}/standings`
    if (stage && stage !== "current") {
      url += `?stage=${stage}`
    }

    const response = await fetch(url, {
      headers: {
        "X-Auth-Token": API_KEY,
      },
      next: { revalidate: 300 },
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      console.error(`[SERVER][v0] Erro API (${response.status}):`, errorData)

      return NextResponse.json(
        {
          error: errorData.message || "Erro ao buscar dados da API",
          standings: [],
        },
        { status: response.status },
      )
    }

    const data = await response.json()

    return NextResponse.json({
      competition: data.competition,
      standings: data.standings || [],
    })
  } catch (error) {
    console.error("[SERVER][v0] Erro na API:", error)
    return NextResponse.json({ error: "Erro ao buscar classificação", standings: [] }, { status: 500 })
  }
}
