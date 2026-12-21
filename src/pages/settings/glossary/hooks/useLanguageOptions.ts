import { useLanguages } from '../../../../shared/hooks/useTranslateReferenceData'
import { GLOSSARY_COPY } from '../constants/glossaryCopy'

/** `GET /languages` as select options, with a placeholder that tells loading apart. */
export const useLanguageOptions = () => {
  const languages = useLanguages()
  const options = (languages.data ?? []).map((language) => ({ value: language.code, label: language.name }))
  const placeholder = languages.isPending ? GLOSSARY_COPY.languagesLoading : GLOSSARY_COPY.languagePlaceholder
  return { options, placeholder, pending: languages.isPending, error: languages.isError ? languages.error : null, retry: languages.refetch }
}
