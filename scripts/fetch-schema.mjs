// GitHub GraphQL 스키마 다운로드 스크립트
//
// 실행: npm run schema:fetch
//   (내부에서 `node --env-file=.env.local scripts/fetch-schema.mjs` 호출)
//
// .env.local 에 VITE_GITHUB_TOKEN=ghp_... 가 정의되어 있어야 합니다.
// 결과물: schema/schema.graphql (SDL 형식, Relay 컴파일러가 사용)

import { writeFileSync, mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { getIntrospectionQuery, buildClientSchema, printSchema } from 'graphql'

const TOKEN = process.env.VITE_GITHUB_TOKEN ?? process.env.GITHUB_TOKEN

if (!TOKEN || TOKEN === 'ghp_replace_me') {
  console.error('❌ VITE_GITHUB_TOKEN 이 설정되지 않았습니다.')
  console.error('   .env.example 을 .env.local 로 복사하고 토큰을 채워주세요:')
  console.error('   $ cp .env.example .env.local')
  process.exit(1)
}

const ENDPOINT = 'https://api.github.com/graphql'
const OUT = 'schema/schema.graphql'

console.log('→ Fetching introspection from', ENDPOINT)

const res = await fetch(ENDPOINT, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${TOKEN}`,
    'User-Agent': 'cardoc-assignment-schema-fetch',
  },
  body: JSON.stringify({ query: getIntrospectionQuery({ descriptions: true }) }),
})

if (!res.ok) {
  console.error(`❌ Introspection failed: HTTP ${res.status}`)
  console.error(await res.text())
  process.exit(1)
}

const json = await res.json()
if (json.errors) {
  console.error('❌ GraphQL errors:', JSON.stringify(json.errors, null, 2))
  process.exit(1)
}

const schema = buildClientSchema(json.data)
const sdl = printSchema(schema)

mkdirSync(dirname(OUT), { recursive: true })
writeFileSync(OUT, sdl, 'utf8')
console.log(`✅ Wrote ${OUT} (${sdl.length.toLocaleString()} bytes)`)
