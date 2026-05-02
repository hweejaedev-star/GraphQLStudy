import { graphql, useFragment } from 'react-relay'
import type { RepositoryCard_repository$key } from '../__generated__/RepositoryCard_repository.graphql'
import BookmarkButton from './BookmarkButton'
import StarButton from './StarButton'
import { formatCompact, formatRelativeTime } from '../utils/format'
import styles from './RepositoryCard.module.css'

const fragment = graphql`
  fragment RepositoryCard_repository on Repository {
    id
    nameWithOwner
    url
    description
    homepageUrl
    stargazerCount
    forkCount
    watchers {
      totalCount
    }
    issues(states: OPEN) {
      totalCount
    }
    pullRequests(states: OPEN) {
      totalCount
    }
    primaryLanguage {
      name
      color
    }
    licenseInfo {
      name
      spdxId
    }
    pushedAt
    isArchived
    isFork
    isPrivate
    repositoryTopics(first: 6) {
      nodes {
        topic {
          name
        }
      }
    }
    owner {
      login
      avatarUrl(size: 80)
      url
    }
    ...StarButton_repository
  }
`

type Props = {
  repository: RepositoryCard_repository$key
}

export default function RepositoryCard({ repository }: Props) {
  const data = useFragment(fragment, repository)
  const topics = data.repositoryTopics.nodes ?? []

  return (
    <article className={styles.card}>
      <header className={styles.header}>
        <a href={data.owner.url} target="_blank" rel="noreferrer">
          <img className={styles.avatar} src={data.owner.avatarUrl} alt="" />
        </a>
        <div className={styles.titleBlock}>
          <a className={styles.title} href={data.url} target="_blank" rel="noreferrer">
            {data.nameWithOwner}
          </a>
          <div className={styles.badges}>
            {data.isArchived && <span className={`${styles.badge} ${styles.warn}`}>Archived</span>}
            {data.isFork && <span className={styles.badge}>Fork</span>}
            {data.isPrivate && <span className={styles.badge}>Private</span>}
          </div>
        </div>
        <div className={styles.actions}>
          <StarButton repository={data} />
          <BookmarkButton
            snapshot={{
              id: data.id,
              nameWithOwner: data.nameWithOwner,
              url: data.url,
              description: data.description ?? null,
              primaryLanguage: data.primaryLanguage?.name ?? null,
              stargazerCount: data.stargazerCount,
            }}
          />
        </div>
      </header>

      {data.description && <p className={styles.description}>{data.description}</p>}

      {topics.length > 0 && (
        <ul className={styles.topics}>
          {topics.map(
            (n) =>
              n && (
                <li key={n.topic.name} className={styles.topic}>
                  {n.topic.name}
                </li>
              ),
          )}
        </ul>
      )}

      <dl className={styles.metrics}>
        {data.primaryLanguage && (
          <span className={styles.metric}>
            <span
              className={styles.dot}
              style={{ background: data.primaryLanguage.color ?? '#888' }}
            />
            {data.primaryLanguage.name}
          </span>
        )}
        <span className={styles.metric}>⑂ {formatCompact(data.forkCount)}</span>
        <span className={styles.metric}>👁 {formatCompact(data.watchers.totalCount)}</span>
        <span className={styles.metric}>🐛 {formatCompact(data.issues.totalCount)}</span>
        <span className={styles.metric}>🟢 PR {formatCompact(data.pullRequests.totalCount)}</span>
        {data.licenseInfo && (
          <span className={styles.metric} title={data.licenseInfo.name}>
            📄 {data.licenseInfo.spdxId}
          </span>
        )}
        <span className={styles.metric}>🕒 {formatRelativeTime(data.pushedAt)}</span>
      </dl>

      {data.homepageUrl && (
        <a className={styles.homepage} href={data.homepageUrl} target="_blank" rel="noreferrer">
          🌐 {data.homepageUrl}
        </a>
      )}
    </article>
  )
}
