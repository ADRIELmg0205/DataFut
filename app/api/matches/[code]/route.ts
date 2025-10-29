import { type NextRequest, NextResponse } from "next/server"

const BASE_URL = "https://api.football-data.org/v4"

export async function GET(request: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params
  const searchParams = request.nextUrl.searchParams
  const stage = searchParams.get("stage")

  if (!code) {
    return NextResponse.json({ error: "Código da competição é obrigatório" }, { status: 400 })
  }

  const apiKey = process.env.FOOTBALL_DATA_API_KEY

  if (!apiKey) {
    console.error("[SERVER][v0] API key não configurada")
    return NextResponse.json({ error: "API key não configurada" }, { status: 500 })
  }

  try {
    console.log("[SERVER][v0] Buscando matches para código:", code, "stage:", stage)

    let url = `${BASE_URL}/competitions/${code}/matches?status=FINISHED,SCHEDULED`
    if (stage && stage !== "current") {
      url += `&stage=${stage}`
    }

    console.log("[SERVER][v0] URL da API:", url)

    const response = await fetch(url, {
      headers: {
        "X-Auth-Token": apiKey,
      },
      next: { revalidate: 300 },
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error("[SERVER][v0] Erro da API:", response.status, errorText)
      return NextResponse.json(
        { error: "Erro ao buscar dados da API", details: errorText },
        { status: response.status },
      )
    }

    const data = await response.json()
    console.log("[SERVER][v0] Total de jogos retornados:", data.matches?.length || 0)

    return NextResponse.json(data.matches || [])
  } catch (error) {
    console.error("[SERVER][v0] Erro ao buscar matches:", error)
    return NextResponse.json({ error: "Erro ao buscar dados da API" }, { status: 500 })
  }
}
