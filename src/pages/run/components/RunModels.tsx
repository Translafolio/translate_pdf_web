import Panel from '../../../shared/components/ui/Panel'
import Table, { type TableColumn } from '../../../shared/components/ui/Table'
import { useLlmCredentials } from '../../../shared/hooks/useLlmCredentials'
import type { LlmStepSettings, Run } from '../../../shared/models/api'
import { formatCount, formatTokens } from '../../../shared/utils/format'
import { MODEL_JOBS, RUN_COPY } from '../constants/runCopy'
import styles from '../RunPage.module.css'
import { runModels, type RunModel } from '../utils/runModels'
import RunTokens from './RunTokens'

const limitsText = ({ context_window_tokens: context, max_output_tokens: output }: LlmStepSettings) => {
  const limits = [
    context === null ? null : RUN_COPY.context(formatTokens(context)),
    output === null ? null : RUN_COPY.output(formatTokens(output)),
  ].filter((limit) => limit !== null)
  return limits.length > 0 ? limits.join(' · ') : RUN_COPY.modelDefaults
}

const TokensCell = ({ tokens }: RunModel) => {
  if (!tokens) return RUN_COPY.none
  return (
    <span className={styles.tokens}>
      {formatCount(tokens.total)}
      <span className={styles.tokensSplit}>
        {RUN_COPY.tokensSplit(formatCount(tokens.prompt), formatCount(tokens.completion))}
      </span>
    </span>
  )
}

const TOKENS_COLUMN: TableColumn<RunModel> = {
  id: 'tokens',
  header: RUN_COPY.tokens,
  align: 'end',
  cell: (row) => <TokensCell {...row} />,
}

/** The model, credential, limits and tokens of each job. The models are those of when the run started. */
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
    ...(run.token_usage.length > 0 ? [TOKENS_COLUMN] : []),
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
      <RunTokens run={run} />
    </Panel>
  )
}

export default RunModels
