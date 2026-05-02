import { graphql, useLazyLoadQuery } from 'react-relay'
import type { SearchResultsQuery } from '../__generated__/SearchResultsQuery.graphql'
import RepositoryList from './RepositoryList'

const query = graphql`
  query SearchResultsQuery($query: String!, $first: Int!) {
    ...RepositoryList_search @arguments(query: $query, first: $first)
  }
`

const PAGE_SIZE = 20

type Props = {
  query: string
}

export default function SearchResults({ query: q }: Props) {
  const data = useLazyLoadQuery<SearchResultsQuery>(query, { query: q, first: PAGE_SIZE })
  return <RepositoryList searchRef={data} />
}
