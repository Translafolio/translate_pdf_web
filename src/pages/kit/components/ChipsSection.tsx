import Card from '../../../shared/components/ui/Card'
import Chip from '../../../shared/components/ui/Chip'
import LetterAvatar from '../../../shared/components/ui/LetterAvatar'
import { FOLDERS } from '../models/kitSamples'
import styles from '../KitPage.module.css'
import KitSection from './KitSection'

const TITLE = 'Chips, tags and avatars'

const documentsLabel = (count: number) => (count === 1 ? '1 document' : `${count} documents`)

const ChipsSection = () => (
  <KitSection title={TITLE}>
    <div className={styles.row}>
      <Chip tone="neutral" dot>Original</Chip>
      <Chip tone="warning" dot>Queued</Chip>
      <Chip tone="info" dot>Translating 30%</Chip>
      <Chip tone="success" dot>Translated · EN→KO</Chip>
      <Chip tone="danger" dot>Failed</Chip>
      <Chip tone="info">Preview</Chip>
    </div>
    <div className={styles.row}>
      <Chip tone="sage" shape="square" size="sm">Product</Chip>
      <Chip tone="mint" shape="square" size="sm">Marketing</Chip>
      <Chip tone="sand" shape="square" size="sm">Operations</Chip>
      <Chip tone="lavender" shape="square" size="sm">Research</Chip>
      <Chip tone="blush" shape="square" size="sm">Manga</Chip>
    </div>
    <ul className={styles.folders}>
      {FOLDERS.map((folder) => (
        <li key={folder.id}>
          <Card interactive className={styles.folder}>
            <LetterAvatar name={folder.name} size="lg" badge={folder.id === 'operations'} />
            <div>
              <p className={styles.folderName}>{folder.name}</p>
              <p className={styles.caption}>{documentsLabel(folder.count)}</p>
            </div>
          </Card>
        </li>
      ))}
    </ul>
  </KitSection>
)

export default ChipsSection
