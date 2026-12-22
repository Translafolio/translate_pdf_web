import Panel from '../../../shared/components/ui/Panel'
import Table, { type TableColumn } from '../../../shared/components/ui/Table'
import { useLlmCredentials } from '../../../shared/hooks/useLlmCredentials'
import type { LlmStepSettings, Run } from '../../../shared/models/api'
import { formatTokens } from '../../../shared/utils/format'
import { MODEL_JOBS, RUN_COPY } from '../constants/runCopy'
import styles from '../RunPage.module.css'
import { runModels, type RunModel } from '../utils/runModels'

const limitsText = ({ context_window_tokens: context, max_output_tokens: output }: LlmStepSettings) => {
  const limits = [
    context === null ? null : RUN_COPY.context(formatTokens(context)),
    output === null ? null : RUN_COPY.output(formatTokens(output)),
  ].filter((limit) => limit !== null)
  return limits.length > 0 ? limits.join(' · ') : RUN_COPY.modelDefaults
}

/** The model, credential and limits of each job, as they were when the run started. */
const RunModels = ({ run }: { run: Run }) => {
  const credentials = useLlmCredentials()
  const credentialName = (id: string) => {
    if (!credentials.data) return RUN_COPY.none
    return credentials.data.find((credential) => credential.id === id)?.name ?? RUN_COPY.deletedCredential
  }

  const columns: TableColumn<RunModel>[] = [
    { id: 'job', header: RUN_COPY.job, primary: true, cell: ({ id }) => MODEL_JOBS[id] },
    { id: 'model', header: RUN_COPY.model, cell: ({ settings }) => <span className={styles.model}>{settings.model}</span> },
    { id: 'credential', header: RUN_COPY.credential, cell: ({ settings }) => credentialName(settings.credential_id) },
    { id: 'limits', header: RUN_COPY.limits, cell: ({ settings }) => limitsText(settings) },
  ]

  return (
    <Panel title={RUN_COPY.models}>
      <p className={styles.muted}>{RUN_COPY.modelsText}</p>
      <Table
        caption={RUN_COPY.modelsCaption}
        columns={columns}
        rows={runModels(run)}
        getRowKey={({ id }) => id}
        density="compact"
      />
    </Panel>
  )
}

export default RunModels
