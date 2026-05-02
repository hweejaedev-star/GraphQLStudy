import { Environment, Network, RecordSource, Store } from 'relay-runtime'
import type { FetchFunction } from 'relay-runtime'
import { fetchGraphQL } from './fetchGraphQL'

const fetchFn: FetchFunction = async (params, variables) => {
  return fetchGraphQL(params.text ?? '', variables)
}

export const environment = new Environment({
  network: Network.create(fetchFn),
  store: new Store(new RecordSource()),
})
