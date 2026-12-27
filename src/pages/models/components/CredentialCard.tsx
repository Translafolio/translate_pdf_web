import { Ellipsis, Pencil, ShieldAlert, Trash2 } from 'lucide-react'
import IconButton from '../../../shared/components/ui/IconButton'
import LetterAvatar from '../../../shared/components/ui/LetterAvatar'
import Menu from '../../../shared/components/ui/Menu'
import { credentialProvider, providerLabel } from '../../../shared/constants/providers'
import type { LlmCredential } from '../../../shared/models/api'
import { MODELS_COPY } from '../constants/modelsCopy'
import styles from '../ModelsPage.module.css'

export type CredentialCardProps = {
  credential: LlmCredential
  onEdit: (credential: LlmCredential) => void
  onDelete: (credential: LlmCredential) => void
}

/** A provider avatar, the name, endpoint and key ending, with Edit and Delete (PLAN.md §5.6). */
const CredentialCard = ({ credential, onEdit, onDelete }: CredentialCardProps) => (
  <li className={styles.credential}>
    <LetterAvatar name={providerLabel(credentialProvider(credential))} />
    <div className={styles.credentialText}>
      <span className={styles.credentialName}>{credential.name}</span>
      <span className={styles.credentialMeta}>
        {providerLabel(credentialProvider(credential))} · {credential.base_url ?? MODELS_COPY.providerEndpoint}
      </span>
      <span className={styles.credentialMeta}>
        <span className={styles.keyEnding}>
          {credential.api_key_last_four ? MODELS_COPY.keyEnding(credential.api_key_last_four) : MODELS_COPY.noKey}
        </span>
        {credential.verify_tls ? null : (
          <span className={styles.tlsOff}>
            <ShieldAlert aria-hidden="true" size={14} />
            {MODELS_COPY.tlsOff}
          </span>
        )}
      </span>
    </div>
    <Menu
      items={[
        { id: 'edit', label: MODELS_COPY.edit, icon: <Pencil />, onSelect: () => onEdit(credential) },
        { id: 'delete', label: MODELS_COPY.delete, icon: <Trash2 />, tone: 'danger', onSelect: () => onDelete(credential) },
      ]}
      trigger={<IconButton size="sm" variant="ghost" label={MODELS_COPY.actionsFor(credential.name)} icon={<Ellipsis />} />}
    />
  </li>
)

export default CredentialCard
