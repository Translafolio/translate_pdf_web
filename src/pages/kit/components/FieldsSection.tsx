import { Mail } from 'lucide-react'
import { useState } from 'react'
import Checkbox from '../../../shared/components/ui/Checkbox'
import Dropzone from '../../../shared/components/ui/Dropzone'
import PasswordField from '../../../shared/components/ui/PasswordField'
import SearchField from '../../../shared/components/ui/SearchField'
import SegmentedControl from '../../../shared/components/ui/SegmentedControl'
import Select from '../../../shared/components/ui/Select'
import StepSlider from '../../../shared/components/ui/StepSlider'
import Switch from '../../../shared/components/ui/Switch'
import TextField from '../../../shared/components/ui/TextField'
import {
  LANGUAGE_OPTIONS,
  OCR_QUALITY_OPTIONS,
  VIEW_MODE_OPTIONS,
  type OcrQuality,
  type ViewMode,
} from '../models/kitSamples'
import styles from '../KitPage.module.css'
import KitSection from './KitSection'

const TITLE = 'Form controls'

const FieldsSection = () => {
  const [language, setLanguage] = useState('kor')
  const [viewMode, setViewMode] = useState<ViewMode>('original')
  const [verifyTls, setVerifyTls] = useState(true)
  const [quality, setQuality] = useState<OcrQuality>('medium')
  const [droppedName, setDroppedName] = useState<string | null>(null)

  return (
    <KitSection title={TITLE}>
      <SearchField label="Search documents" placeholder="Search…" shortcut="⌘K" />
      <TextField label="Email" type="email" placeholder="you@example.com" leadingIcon={<Mail />} hint="Only stored for now." />
      <TextField label="Username" defaultValue="a" error="Use at least 3 characters." />
      <PasswordField label="Password" hint="12 to 128 characters." />
      <Select
        label="Target language"
        options={LANGUAGE_OPTIONS}
        value={language}
        onValueChange={setLanguage}
      />
      <div className={styles.stack}>
        <SegmentedControl label="View" options={[...VIEW_MODE_OPTIONS]} value={viewMode} onValueChange={setViewMode} />
      </div>
      <Switch
        label="Verify TLS certificate"
        description="Turn off only for a self-signed endpoint you trust."
        checked={verifyTls}
        onCheckedChange={setVerifyTls}
      />
      <Checkbox label="Remember me" description="Stay signed in for 90 days instead of 7." />
      <StepSlider
        label="OCR quality"
        options={[...OCR_QUALITY_OPTIONS]}
        value={quality}
        onValueChange={setQuality}
        hint="Higher is slower."
      />
      <Dropzone
        title="Drop a PDF to translate it"
        description={droppedName ? `Chosen: ${droppedName}` : 'PDF files only.'}
        accept="application/pdf"
        onFiles={([file]) => setDroppedName(file?.name ?? null)}
      />
    </KitSection>
  )
}

export default FieldsSection
