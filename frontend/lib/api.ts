import type { ExtractResponse } from "@/types/crm"

export async function extractCRMData(
  rows: object[],
  headers: string[]
): Promise<ExtractResponse> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL

  if (!apiUrl) {
    throw new Error("API URL is not configured. Please set NEXT_PUBLIC_API_URL.")
  }

  const response = await fetch(`${apiUrl}/api/extract`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ rows, headers }),
  })

  if (!response.ok) {
    const errorBody = await response.text()
    let message = `Server error (${response.status})`
    try {
      const parsed = JSON.parse(errorBody)
      if (parsed.error) message = parsed.error
    } catch {
      if (errorBody) message = errorBody
    }
    throw new Error(message)
  }

  return response.json()
}
