import { type NextRequest, NextResponse } from "next/server"

const BASE_URL = "https://api.football-data.org/v4"

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const { searchParams } = new URL(request.url)
  const status = searchParams.get("status") || "ALL"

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
    console.log(`[v0] Buscando jogos do time ID: ${id} com status: ${status}`)

    const statusParam = status !== "ALL" ? `?status=${status}` : ""
    const response = await fetch(`${BASE_URL}/teams/${id}/matches${statusParam}`, {
      headers: {
        "X-Auth-Token": apiKey,
      },
      next: { revalidate: 1800 },
    })

    if (!response.ok) {
      console.error(`[v0] Erro na API: ${response.status} ${response.statusText}`)

      if (response.status === 403) {
        return NextResponse.json({ matches: [] })
      }

      throw new Error("Erro ao buscar jogos do time")
    }

    const data = await response.json()
    console.log(`[v0] Jogos encontrados: ${data.matches?.length || 0}`)

    return NextResponse.json({ matches: data.matches || [] })
  } catch (error) {
    console.error("[v0] Erro ao buscar jogos do time:", error)
    return NextResponse.json({ matches: [] })
  }
}
