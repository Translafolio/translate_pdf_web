import { Copy, Download, FileText, RotateCcw, ScanText } from 'lucide-react'
import { useState } from 'react'
import { extractTextMock } from '../../../mocks/toolsMock'
import PageHeader from '../../../shared/components/layout/PageHeader'
import Button from '../../../shared/components/ui/Button'
import Dropzone from '../../../shared/components/ui/Dropzone'
import InlineAlert from '../../../shared/components/ui/InlineAlert'
import Select from '../../../shared/components/ui/Select'
import StepSlider from '../../../shared/components/ui/StepSlider'
import { DEFAULT_RUN_OPTIONS, OCR_ENGINE_OPTIONS, OCR_QUALITY_OPTIONS } from '../../../shared/constants/runLabels'
import { formatBytes } from '../../../shared/utils/format'
import { OCR_COPY } from './constants/ocrCopy'
import styles from './OcrPage.module.css'

type OcrEngine = (typeof OCR_ENGINE_OPTIONS)[number]['value']
type OcrQuality = (typeof OCR_QUALITY_OPTIONS)[number]['value']

const ACCEPT = 'application/pdf,.pdf,image/png,image/jpeg'

const downloadText = (text: string, name: string) => {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain' }))
  const link = Object.assign(document.createElement('a'), { href: url, download: `${name.replace(/\.[^.]+$/, '')}.txt` })
  link.click()
  URL.revokeObjectURL(url)
}

/** Dropzone, engine and quality, then the extracted text (PLAN.md §5.7, mock). */
const OcrPage = () => {
  const [file, setFile] = useState<File | null>(null)
  const [engine, setEngine] = useState<OcrEngine>(DEFAULT_RUN_OPTIONS.ocrEngine)
  const [quality, setQuality] = useState<OcrQuality>(DEFAULT_RUN_OPTIONS.ocrQuality)
  const [busy, setBusy] = useState(false)
  const [text, setText] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  const extract = () => {
    if (!file) return
    setBusy(true)
    extractTextMock(file)
      .then(setText)
      .finally(() => setBusy(false))
  }

  const reset = () => {
    setFile(null)
    setText(null)
  }

  const copy = () => {
    if (!text) return
    void navigator.clipboard?.writeText(text).then(() => {
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1500)
    })
  }

  return (
    <div className={styles.page}>
      <PageHeader title={OCR_COPY.title} description={OCR_COPY.description} />
      <InlineAlert tone="info" title={OCR_COPY.previewNote} />
      <div className={styles.layout}>
        <section className={styles.card} aria-label={OCR_COPY.file}>
          {file ? (
            <div className={styles.file}>
              <FileText aria-hidden="true" />
              <span className={styles.fileName}>{file.name}</span>
              <span className={styles.muted}>{formatBytes(file.size)}</span>
              <Button size="sm" variant="ghost" onClick={reset}>
                {OCR_COPY.replace}
              </Button>
            </div>
          ) : (
            <Dropzone
              title={OCR_COPY.dropTitle}
              description={OCR_COPY.dropText}
              accept={ACCEPT}
              onFiles={([chosen]) => {
                if (chosen) setFile(chosen)
              }}
            />
          )}
          <Select
            label={OCR_COPY.engine}
            hint={OCR_ENGINE_OPTIONS.find((option) => option.value === engine)?.description}
            options={OCR_ENGINE_OPTIONS}
            value={engine}
            onValueChange={(value) => setEngine(value as OcrEngine)}
          />
          <StepSlider label={OCR_COPY.quality} options={OCR_QUALITY_OPTIONS} value={quality} onValueChange={setQuality} />
          <Button variant="primary" leadingIcon={<ScanText />} disabled={!file} loading={busy} onClick={extract}>
            {busy ? OCR_COPY.extracting : OCR_COPY.extract}
          </Button>
        </section>
        {text ? (
          <section className={styles.card} aria-labelledby="ocr-result">
            <header className={styles.resultHeader}>
              <h2 id="ocr-result">{OCR_COPY.result}</h2>
              <div className={styles.actions}>
                <Button size="sm" leadingIcon={<Copy />} onClick={copy}>
                  {copied ? OCR_COPY.copied : OCR_COPY.copy}
                </Button>
                <Button size="sm" leadingIcon={<Download />} onClick={() => file && downloadText(text, file.name)}>
                  {OCR_COPY.download}
                </Button>
                <Button size="sm" variant="ghost" leadingIcon={<RotateCcw />} onClick={reset}>
                  {OCR_COPY.startOver}
                </Button>
              </div>
            </header>
            <pre className={styles.text} tabIndex={0}>
              {text}
            </pre>
          </section>
        ) : null}
      </div>
    </div>
  )
}

export default OcrPage
