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
    console.log(`[v0] Buscando dados do time ID: ${id}`)

    const response = await fetch(`${BASE_URL}/teams/${id}`, {
      headers: {
        "X-Auth-Token": apiKey,
      },
      next: { revalidate: 3600 },
    })

    if (!response.ok) {
      console.error(`[v0] Erro na API: ${response.status} ${response.statusText}`)
      throw new Error("Erro ao buscar dados do time")
    }

    const data = await response.json()
    console.log(`[v0] Dados do time carregados: ${data.name}`)

    return NextResponse.json({ team: data })
  } catch (error) {
    console.error("[v0] Erro ao buscar dados do time:", error)
    return NextResponse.json({ error: "Erro ao buscar dados do time" }, { status: 500 })
  }
}
