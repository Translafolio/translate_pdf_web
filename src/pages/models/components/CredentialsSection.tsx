import PagedList from '../../../shared/components/ui/PagedList'
import { KeyRound, Plus } from 'lucide-react'
import { useState } from 'react'
import Button from '../../../shared/components/ui/Button'
import EmptyState from '../../../shared/components/ui/EmptyState'
import InlineAlert from '../../../shared/components/ui/InlineAlert'
import Skeleton from '../../../shared/components/ui/Skeleton'
import type { LlmCredential } from '../../../shared/models/api'
import { errorMessage } from '../../../shared/utils/api/errorMessage'
import { MODELS_COPY } from '../constants/modelsCopy'
import type { useLlmCredentials } from '../../../shared/hooks/useLlmCredentials'
import styles from '../ModelsPage.styles'
import CredentialCard from './CredentialCard'
import CredentialDialog from './CredentialDialog'
import DeleteCredentialDialog from './DeleteCredentialDialog'

const SKELETON_CARDS = 2

type Editing = { credential: LlmCredential | null } | null

export type CredentialsSectionProps = { credentials: ReturnType<typeof useLlmCredentials> }

type CredentialListProps = CredentialsSectionProps & {
  onAdd: () => void
  onEdit: (credential: LlmCredential) => void
  onDelete: (credential: LlmCredential) => void
}

const CredentialList = ({ credentials, onAdd, onEdit, onDelete }: CredentialListProps) => {
  if (credentials.isPending) {
    return (
      <div className={styles.cards} aria-busy="true">
        {Array.from({ length: SKELETON_CARDS }, (_, card) => (
          <Skeleton key={card} height={84} radius="var(--chakra-radii-lg)" />
        ))}
      </div>
    )
  }
  if (credentials.isError) {
    return (
      <InlineAlert
        error={credentials.error}
        tone="danger"
        title={MODELS_COPY.credentialsFailed}
        action={
          <Button size="sm" onClick={() => void credentials.refetch()}>
            {MODELS_COPY.retry}
          </Button>
        }
      >
        {errorMessage(credentials.error)}
      </InlineAlert>
    )
  }
  if (credentials.data.length === 0) {
    return (
      <EmptyState
        icon={<KeyRound />}
        title={MODELS_COPY.credentialsEmpty}
        description={MODELS_COPY.credentialsEmptyText}
        action={
          <Button variant="primary" leadingIcon={<Plus />} onClick={onAdd}>
            {MODELS_COPY.addCredential}
          </Button>
        }
      />
    )
  }
  return (
    <PagedList items={credentials.data} label="Credentials">
      {(visible) => (
        <ul className={styles.cards}>
          {visible.map((credential) => (
            <CredentialCard key={credential.id} credential={credential} onEdit={onEdit} onDelete={onDelete} />
          ))}
        </ul>
      )}
    </PagedList>
  )
}

/** The credential cards with their add, edit and delete dialogs. */
const CredentialsSection = ({ credentials }: CredentialsSectionProps) => {
  const [editing, setEditing] = useState<Editing>(null)
  const [deleting, setDeleting] = useState<LlmCredential | null>(null)
  const add = () => setEditing({ credential: null })

  return (
    <section id="credentials" className={styles.section} aria-labelledby="credentials-title">
      <header className={styles.sectionHeader}>
        <div>
          <h2 id="credentials-title">{MODELS_COPY.credentials}</h2>
          <p className={styles.muted}>{MODELS_COPY.credentialsText}</p>
        </div>
        {credentials.data?.length ? (
          <Button leadingIcon={<Plus />} onClick={add}>
            {MODELS_COPY.addCredential}
          </Button>
        ) : null}
      </header>
      <CredentialList
        credentials={credentials}
        onAdd={add}
        onEdit={(credential) => setEditing({ credential })}
        onDelete={setDeleting}
      />
      <CredentialDialog
        open={editing !== null}
        credential={editing?.credential ?? null}
        onClose={() => setEditing(null)}
      />
      <DeleteCredentialDialog credential={deleting} onClose={() => setDeleting(null)} />
    </section>
  )
}

export default CredentialsSection
