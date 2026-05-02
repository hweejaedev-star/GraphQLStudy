import { graphql, usePaginationFragment } from 'react-relay'
import type { RepositoryListPaginationQuery } from '../__generated__/RepositoryListPaginationQuery.graphql'
import type { RepositoryList_search$key } from '../__generated__/RepositoryList_search.graphql'
import RepositoryCard from './RepositoryCard'
import { formatNumber } from '../utils/format'
import styles from './RepositoryList.module.css'

const fragment = graphql`
  fragment RepositoryList_search on Query
  @argumentDefinitions(
    query: { type: "String!" }
    first: { type: "Int", defaultValue: 20 }
    after: { type: "String" }
  )
  @refetchable(queryName: "RepositoryListPaginationQuery") {
    search(query: $query, type: REPOSITORY, first: $first, after: $after)
      @connection(key: "RepositoryList_search") {
      repositoryCount
      edges {
        node {
          __typename
          ... on Repository {
            id
            ...RepositoryCard_repository
          }
        }
      }
    }
  }
`

const PAGE_SIZE = 20

type Props = {
  searchRef: RepositoryList_search$key
}

export default function RepositoryList({ searchRef }: Props) {
  const { data, loadNext, hasNext, isLoadingNext } = usePaginationFragment<
    RepositoryListPaginationQuery,
    RepositoryList_search$key
  >(fragment, searchRef)

  const total = data.search.repositoryCount
  const edges = data.search.edges ?? []

  if (total === 0) {
    return <div className={styles.empty}>검색 결과가 없습니다.</div>
  }

  return (
    <section>
      <p className={styles.total}>총 {formatNumber(total)} 개</p>
      <ul className={styles.list}>
        {edges.map((edge, idx) => {
          const node = edge?.node
          if (!node || node.__typename !== 'Repository') return null
          return (
            <li key={node.id ?? idx}>
              <RepositoryCard repository={node} />
            </li>
          )
        })}
      </ul>
      {hasNext && (
        <button
          className={styles.loadMore}
          disabled={isLoadingNext}
          onClick={() => loadNext(PAGE_SIZE)}
        >
          {isLoadingNext ? '불러오는 중…' : '더 보기'}
        </button>
      )}
    </section>
  )
}
