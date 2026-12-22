import { Link } from '@tanstack/react-router'
import type { UseQueryResult } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { TRANSLATE_LABELS } from '../../constants/translateLabels'
import type { LlmSettings } from '../../models/api'
import { buttonClasses } from '../ui/buttonClasses'
import InlineAlert from '../ui/InlineAlert'

export type ModelSettingsNoticeProps = {
  /** The saved settings: null when there are none. */
  settings: UseQueryResult<LlmSettings | null>
  /** Why models are needed. */
  children: ReactNode
}

/** Asks to choose the models first. Shows nothing once they are saved. */
const ModelSettingsNotice = ({ settings, children }: ModelSettingsNoticeProps) => {
  if (settings.isError) return <InlineAlert tone="warning" title={TRANSLATE_LABELS.settingsFailed} />
  if (settings.data !== null) return null
  return (
    <InlineAlert
      tone="warning"
      title={TRANSLATE_LABELS.settingsTitle}
      action={
        <Link to="/models" className={buttonClasses({ size: 'sm' })}>
          {TRANSLATE_LABELS.settingsLink}
        </Link>
      }
    >
      {children}
    </InlineAlert>
  )
}

export default ModelSettingsNotice
