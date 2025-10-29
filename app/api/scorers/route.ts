import { NextResponse } from "next/server"

const API_KEY = process.env.FOOTBALL_DATA_API_KEY || ""
const BASE_URL = "https://api.football-data.org/v4"

export async function GET() {
  try {
    // Premier League como exemplo (código PL)
    const response = await fetch(`${BASE_URL}/competitions/PL/scorers`, {
      headers: {
        "X-Auth-Token": API_KEY,
      },
      next: { revalidate: 3600 }, // Cache por 1 hora
    })

    if (!response.ok) {
      throw new Error("Erro ao buscar dados da API")
    }

    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error("Erro na API:", error)
    return NextResponse.json({ error: "Erro ao buscar artilheiros", scorers: [] }, { status: 500 })
  }
}
