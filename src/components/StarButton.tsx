import { graphql, useFragment, useMutation } from 'react-relay'
import type { StarButton_repository$key } from '../__generated__/StarButton_repository.graphql'
import type { StarButtonAddStarMutation } from '../__generated__/StarButtonAddStarMutation.graphql'
import type { StarButtonRemoveStarMutation } from '../__generated__/StarButtonRemoveStarMutation.graphql'
import { formatCompact } from '../utils/format'
import styles from './StarButton.module.css'

const fragment = graphql`
  fragment StarButton_repository on Repository {
    id
    viewerHasStarred
    stargazerCount
  }
`

const addStarMutation = graphql`
  mutation StarButtonAddStarMutation($input: AddStarInput!) {
    addStar(input: $input) {
      starrable {
        ... on Repository {
          id
          viewerHasStarred
          stargazerCount
        }
      }
    }
  }
`

const removeStarMutation = graphql`
  mutation StarButtonRemoveStarMutation($input: RemoveStarInput!) {
    removeStar(input: $input) {
      starrable {
        ... on Repository {
          id
          viewerHasStarred
          stargazerCount
        }
      }
    }
  }
`

type Props = {
  repository: StarButton_repository$key
}

export default function StarButton({ repository }: Props) {
  const repo = useFragment(fragment, repository)
  const [commitAdd, addInFlight] = useMutation<StarButtonAddStarMutation>(addStarMutation)
  const [commitRemove, removeInFlight] =
    useMutation<StarButtonRemoveStarMutation>(removeStarMutation)
  const inFlight = addInFlight || removeInFlight

  const onClick = () => {
    if (inFlight) return
    const variables = { input: { starrableId: repo.id } }

    if (repo.viewerHasStarred) {
      commitRemove({
        variables,
        optimisticResponse: {
          removeStar: {
            starrable: {
              __typename: 'Repository',
              id: repo.id,
              viewerHasStarred: false,
              stargazerCount: Math.max(0, repo.stargazerCount - 1),
            },
          },
        },
      })
    } else {
      commitAdd({
        variables,
        optimisticResponse: {
          addStar: {
            starrable: {
              __typename: 'Repository',
              id: repo.id,
              viewerHasStarred: true,
              stargazerCount: repo.stargazerCount + 1,
            },
          },
        },
      })
    }
  }

  return (
    <button
      type="button"
      className={styles.btn}
      aria-pressed={repo.viewerHasStarred}
      aria-label={repo.viewerHasStarred ? 'Star 해제' : 'Star 추가'}
      disabled={inFlight}
      onClick={onClick}
    >
      <span>{repo.viewerHasStarred ? '★' : '☆'}</span>
      <span className={styles.count}>{formatCompact(repo.stargazerCount)}</span>
    </button>
  )
}
