const ENDPOINT = 'https://api.github.com/graphql'

export async function fetchGraphQL(text: string, variables: Record<string, unknown>) {
  const token = import.meta.env.VITE_GITHUB_TOKEN
  if (!token) {
    throw new Error(
      'VITE_GITHUB_TOKEN is not set. Copy .env.example to .env.local and fill it in.',
    )
  }

  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ query: text, variables }),
  })

  if (!res.ok) {
    throw new Error(`GitHub GraphQL HTTP ${res.status} ${res.statusText}`)
  }

  return res.json()
}
