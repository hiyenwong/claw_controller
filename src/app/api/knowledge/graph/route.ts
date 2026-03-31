import { NextResponse } from 'next/server'
import { fetchGraphData, fetchGraphStats } from '@/lib/db'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const limit = Number(searchParams.get('limit')) || 500
  const stats = searchParams.get('stats') === 'true'

  try {
    if (stats) {
      const data = fetchGraphStats()
      return NextResponse.json(data)
    }
    const data = fetchGraphData(limit)
    return NextResponse.json(data)
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch graph data', details: String(error) },
      { status: 500 },
    )
  }
}
