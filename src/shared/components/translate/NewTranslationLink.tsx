import { Link } from '@tanstack/react-router'
import { Sparkles } from 'lucide-react'
import { TRANSLATE_LABELS } from '../../constants/translateLabels'
import { buttonClasses } from '../ui/buttonClasses'

/** The main action of the dashboard, documents and storage pages. */
const NewTranslationLink = () => (
  <Link to="/translate" className={buttonClasses({ variant: 'primary' })}>
    <Sparkles aria-hidden="true" size={18} />
    {TRANSLATE_LABELS.newTranslation}
  </Link>
)

export default NewTranslationLink
