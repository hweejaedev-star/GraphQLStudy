# GitHub Repository 검색 (Cardoc 클라이언트 과제)

GitHub GraphQL API + RelayJS 로 구현한 단일 페이지 레포지토리 검색 앱.

## 실행 방법

**필요한 것:** Node.js 20.6 이상, GitHub Personal Access Token (Classic, `public_repo` 스코프)
- 토큰 발급: https://github.com/settings/tokens?type=classic

```bash
npm install

cp .env.example .env.local
# .env.local 의 VITE_GITHUB_TOKEN 에 토큰 입력

npm run schema:fetch   # GitHub GraphQL 스키마 다운로드 (1회)
npm run dev            # http://localhost:5173/
```

빌드/추가 스크립트
```bash
npm run build          # 프로덕션 빌드
npm run preview        # 빌드 결과 미리보기
npm run test           # 단위 테스트 (Vitest)
npm run relay:watch    # GraphQL 변경 자동 컴파일 (개발 시 별도 터미널)
```

---

## 기술 스택

- **Vite** + **React 19** + **TypeScript (strict)**
- **Relay (react-relay 20)** — 과제 필수
- **react-router-dom v7** — URL 기반 검색
- **CSS Modules** — 의존성 없는 스타일 스코핑
- **localStorage** — 북마크 영속화

---

## 구현한 기능

**필수**
- GitHub GraphQL API + Relay (`useLazyLoadQuery`, `useFragment`, `usePaginationFragment`, `useMutation`)
- 단일 페이지 (검색창 + 결과)
- Repository 풍부한 필드: 소유자/아바타, 이름, 설명, 토픽, 주 언어+색, 스타·포크·워처·이슈·PR, 라이선스, 마지막 push, 홈페이지, Archived/Fork/Private 뱃지
- 스키마 다운로드 스크립트 (`scripts/fetch-schema.mjs`)
- `.env.example` 제공
- 검색 트리거: 버튼 클릭 / Enter
- URL 기반 검색: `?q=` 가 단일 진실의 원천 → 직접 진입·뒤로가기·앞으로가기 모두 동기화

**Good to Have**
- 북마크 (localStorage, 즉시 동기화 + 다중 탭 동기화)
- Star 토글 (`addStar`/`removeStar` mutation + optimistic response)
- 페이지네이션 (`@connection` + `usePaginationFragment` "더 보기")

**그 외**
- 로딩 스켈레톤 / 빈 상태 / 에러 상태
- ErrorBoundary + Suspense
- 다크/라이트 모드 (`prefers-color-scheme`)
- 기본 접근성 (`role="search"`, `aria-pressed`, `aria-label`)
- 핵심 훅(`useBookmarks`, `useSearchQueryParam`) 단위 테스트 (Vitest + RTL, 14개)

---

## 폴더 구조

```
src/
├── relay/        Relay Environment + 네트워크 레이어
├── routes/       SearchPage
├── components/   SearchBar / SearchResults / RepositoryList / RepositoryCard /
│                 StarButton / BookmarkButton / BookmarkPanel / ErrorBoundary
├── hooks/        useSearchQueryParam, useBookmarks
├── utils/        포맷 유틸
└── __generated__/ relay-compiler 산출물 (커밋됨)

tests/                     Vitest 단위 테스트
scripts/fetch-schema.mjs   introspection → SDL 변환
schema/schema.graphql      다운로드된 스키마 (커밋됨)
```

---

## 어려웠던 점과 해결

### 북마크 — 같은 페이지 내 즉시 동기화
처음엔 `useState(load)` + `storage` 이벤트로 충분할 거라 생각했는데, 실제로 토글해보니 **다른 컴포넌트(BookmarkPanel) 가 새로고침 전까지 안 바뀌는** 버그가 있었습니다. 원인은 `useState` 가 컴포넌트마다 별도 인스턴스라 BookmarkButton 의 setState 가 BookmarkPanel 까지 전파되지 않았던 것입니다.

`useBookmarks` 를 모듈 레벨 store(items + listeners) 로 끌어올리고 각 컴포넌트가 `useSyncExternalStore` 로 구독하도록 리팩토링 했습니다. mutate → emit → 모든 구독자 동시 갱신이 한 프레임에 발생하도록 만들었습니다. 다중 탭 동기화를 위한 `storage` 리스너는 그대로 두되, 이벤트 수신 시 모듈 store 만 갱신하고 emit 으로 전파하는 식으로 정리했습니다.

### AI 활용
GraphQL API + RelayJS에 대한 예시코드와 주의점을 사전에 학습하였습니다. 까다로워보였지만, 레퍼런스가 충분할테니 LLM을 활용하면 빠른 작업이 가능할 것이라 생각했습니다. 보일러플레이트(네트워크 레이어, ErrorBoundary, CSS scaffolding) 는 LLM 으로 초안과 핵심 기능을 빠르게 구현 후, 세부 구현을 진행했습니다. 위 북마크 버그처럼 실제 동작에서만 드러나는 문제는 AI 코드를 그대로 두면 잘 안 보였고, 직접 디버깅하면서 좁혀 해결했습니다.

---

## 작업 시간

| 구간 | 시간 |
|---|---|
| 환경 설정 (Vite + Relay + 스키마 스크립트) | ~40분 |
| 핵심 기능 (검색 / Fragment / 페이지네이션) | ~50분 |
| Good to Have (북마크 + Star) + 동기화 버그 수정 | ~40분 |
| 테스트 코드 | ~30분 |
| README + 검증 | ~20분 |
| **합계** | **약 3시간** |

---
