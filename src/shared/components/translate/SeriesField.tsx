import { useSeriesSuggestions } from '../../hooks/useSeries'
import Combobox from '../ui/Combobox'

export type SeriesFieldProps = {
  label: string
  hint: string
  value: string
  onChange: (value: string) => void
  onBlur: () => void
  error?: string
}

/** A series title, with the registered ones as suggestions. Any other title is allowed. */
const SeriesField = (props: SeriesFieldProps) => {
  const series = useSeriesSuggestions(props.value)
  const suggestions = series.map(({ title, aliases }) => ({
    value: title,
    hint: aliases.length > 0 ? aliases.join(' · ') : undefined,
    keywords: aliases.join(' '),
  }))
  return <Combobox {...props} suggestions={suggestions} />
}

export default SeriesField
