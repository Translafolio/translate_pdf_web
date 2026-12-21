import { ChevronRight } from 'lucide-react'
import { Controller, useWatch, type Control, type FieldErrors, type UseFormRegister } from 'react-hook-form'
import Select, { type SelectOption } from '../../../../shared/components/ui/Select'
import Switch from '../../../../shared/components/ui/Switch'
import TextField from '../../../../shared/components/ui/TextField'
import ModelField from '../../../../shared/components/llm/ModelField'
import type { LlmProvider } from '../../../../shared/models/api'
import { MODELS_COPY, STEP_COPY } from '../constants/modelsCopy'
import type { RoutingFormValues, RoutingStep } from '../models/routingForm'
import styles from '../ModelsSettingsPage.module.css'

export type RoutingRowProps = {
  step: RoutingStep
  control: Control<RoutingFormValues>
  register: UseFormRegister<RoutingFormValues>
  errors: FieldErrors<RoutingFormValues>
  credentialOptions: SelectOption[]
  providerOf: (credentialId: string) => LlmProvider | null
  needsVision: boolean
}

/** One step's credential and model, with token limits folded away (PLAN.md §5.6). */
const RoutingRow = ({ step, control, register, errors, credentialOptions, providerOf, needsVision }: RoutingRowProps) => {
  const optional = step !== 'default'
  const [useDefault, credentialId] = useWatch({ control, name: [`${step}.useDefault`, `${step}.credentialId`] })
  const stepErrors = errors[step]
  const copy = STEP_COPY[step]
  const headingId = `routing-${step}`

  return (
    <fieldset className={styles.routingRow} aria-labelledby={headingId}>
      <div className={styles.routingHeading}>
        <span id={headingId} className={styles.routingLabel}>
          {copy.label}
        </span>
        <span className={styles.muted}>{copy.hint}</span>
      </div>
      {optional ? (
        <Controller
          control={control}
          name={`${step}.useDefault`}
          render={({ field }) => (
            <Switch label={MODELS_COPY.useDefault} checked={field.value} onCheckedChange={field.onChange} />
          )}
        />
      ) : null}
      {optional && useDefault ? null : (
        <div className={styles.routingFields}>
          <Controller
            control={control}
            name={`${step}.credentialId`}
            render={({ field }) => (
              <Select
                label={MODELS_COPY.credential}
                placeholder={MODELS_COPY.credentialPlaceholder}
                options={credentialOptions}
                value={field.value === '' ? undefined : field.value}
                onValueChange={(value) => field.onChange(value)}
                error={stepErrors?.credentialId?.message}
              />
            )}
          />
          <Controller
            control={control}
            name={`${step}.model`}
            render={({ field }) => (
              <ModelField
                label={MODELS_COPY.model}
                name={field.name}
                provider={credentialId ? providerOf(credentialId) : null}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                error={stepErrors?.model?.message}
                needsVision={needsVision}
              />
            )}
          />
          <details className={styles.limits} open={Boolean(stepErrors?.contextWindow || stepErrors?.maxOutput) || undefined}>
            <summary>
              <ChevronRight aria-hidden="true" size={16} />
              {MODELS_COPY.limits}
            </summary>
            <div className={styles.limitFields}>
              <TextField
                label={MODELS_COPY.contextWindow}
                hint={MODELS_COPY.contextWindowHint}
                inputMode="numeric"
                autoComplete="off"
                error={stepErrors?.contextWindow?.message}
                {...register(`${step}.contextWindow`)}
              />
              <TextField
                label={MODELS_COPY.maxOutput}
                hint={MODELS_COPY.maxOutputHint}
                inputMode="numeric"
                autoComplete="off"
                error={stepErrors?.maxOutput?.message}
                {...register(`${step}.maxOutput`)}
              />
            </div>
          </details>
        </div>
      )}
    </fieldset>
  )
}

export default RoutingRow
