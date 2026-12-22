import {
  CircleAlert,
  CircleCheck,
  Clock3,
  Cpu,
  FileText,
  HardDrive,
  Files,
  Image,
  KeyRound,
  Languages,
  LoaderCircle,
  ScanText,
  Route,
  UserRound,
  Wrench,
  BookA,
} from 'lucide-react'
import type { ReactNode } from 'react'
import { SHELL_LABELS } from '../../constants/shellLabels'
import FolderGroup from '../folders/FolderGroup'
import Chip from '../ui/Chip'
import styles from './AppShell.module.css'
import { PanelLink } from './links'
import type { ShellSection } from './navigation'

export type ContextPanelContentProps = {
  section: ShellSection
  /** Called when a link is followed, so a drawer can close. */
  onNavigate?: () => void
}

type GroupProps = { title: string; children: ReactNode; addon?: ReactNode }

const Group = ({ title, children, addon }: GroupProps) => (
  <section className={styles.group} aria-label={title}>
    <h3 className={styles.groupHeader}>
      {title}
      {addon}
    </h3>
    <ul className={styles.groupList}>{children}</ul>
  </section>
)

const PreviewChip = () => (
  <Chip tone="info" size="sm">
    {SHELL_LABELS.preview}
  </Chip>
)

const LibraryNav = ({ onNavigate }: { onNavigate?: () => void }) => (
  <>
    <Group title={SHELL_LABELS.library}>
      <li>
        <PanelLink
          to="/documents"
          search={{}}
          activeOptions={{ includeSearch: true, exact: true }}
          icon={<Files />}
          onClick={onNavigate}
        >
          {SHELL_LABELS.allDocuments}
        </PanelLink>
      </li>
      <li>
        <PanelLink to="/documents" search={{ status: 'translated' }} icon={<CircleCheck />} onClick={onNavigate}>
          {SHELL_LABELS.translated}
        </PanelLink>
      </li>
      <li>
        <PanelLink to="/documents" search={{ status: 'running' }} icon={<LoaderCircle />} onClick={onNavigate}>
          {SHELL_LABELS.inProgress}
        </PanelLink>
      </li>
      <li>
        <PanelLink to="/documents" search={{ status: 'failed' }} icon={<CircleAlert />} onClick={onNavigate}>
          {SHELL_LABELS.failed}
        </PanelLink>
      </li>
      <li>
        <PanelLink to="/storage" icon={<HardDrive />} onClick={onNavigate}>
          {SHELL_LABELS.storage}
        </PanelLink>
      </li>
    </Group>
    <FolderGroup onNavigate={onNavigate} />
  </>
)

const ActivityNav = ({ onNavigate }: { onNavigate?: () => void }) => (
  <Group title={SHELL_LABELS.runs}>
    <li>
      <PanelLink
        to="/activity"
        search={{}}
        activeOptions={{ includeSearch: true, exact: true }}
        icon={<Clock3 />}
        onClick={onNavigate}
      >
        {SHELL_LABELS.allRuns}
      </PanelLink>
    </li>
    <li>
      <PanelLink to="/activity" search={{ status: 'running' }} icon={<LoaderCircle />} onClick={onNavigate}>
        {SHELL_LABELS.running}
      </PanelLink>
    </li>
    <li>
      <PanelLink to="/activity" search={{ status: 'failed' }} icon={<CircleAlert />} onClick={onNavigate}>
        {SHELL_LABELS.failed}
      </PanelLink>
    </li>
  </Group>
)

const ToolsNav = ({ onNavigate }: { onNavigate?: () => void }) => (
  <Group title={SHELL_LABELS.toolsGroup}>
    <li>
      <PanelLink to="/documents" icon={<Languages />} onClick={onNavigate}>
        {SHELL_LABELS.translateDocument}
      </PanelLink>
    </li>
    <li>
      <PanelLink to="/tools/ocr" icon={<ScanText />} trailing={<PreviewChip />} onClick={onNavigate}>
        {SHELL_LABELS.ocr}
      </PanelLink>
    </li>
    <li>
      <PanelLink to="/tools/images-to-pdf" icon={<Image />} trailing={<PreviewChip />} onClick={onNavigate}>
        {SHELL_LABELS.imagesToPdf}
      </PanelLink>
    </li>
    <li>
      <PanelLink to="/tools/pdf" icon={<Wrench />} trailing={<PreviewChip />} onClick={onNavigate}>
        {SHELL_LABELS.pdfTools}
      </PanelLink>
    </li>
  </Group>
)

const ModelsNav = ({ onNavigate }: { onNavigate?: () => void }) => (
  <Group title={SHELL_LABELS.onThisPage}>
    <li>
      <PanelLink to="/models" hash="credentials" activeOptions={{ includeHash: true }} icon={<KeyRound />} onClick={onNavigate}>
        {SHELL_LABELS.credentials}
      </PanelLink>
    </li>
    <li>
      <PanelLink to="/models" hash="routing" activeOptions={{ includeHash: true }} icon={<Route />} onClick={onNavigate}>
        {SHELL_LABELS.modelRouting}
      </PanelLink>
    </li>
  </Group>
)

const SettingsNav = ({ onNavigate }: { onNavigate?: () => void }) => (
  <Group title={SHELL_LABELS.settingsGroup}>
    <li>
      <PanelLink to="/settings/account" icon={<UserRound />} onClick={onNavigate}>
        {SHELL_LABELS.account}
      </PanelLink>
    </li>
    <li>
      <PanelLink to="/settings/glossary" icon={<BookA />} onClick={onNavigate}>
        {SHELL_LABELS.glossary}
      </PanelLink>
    </li>
  </Group>
)

const HomeNav = ({ onNavigate }: { onNavigate?: () => void }) => (
  <>
    <Group title={SHELL_LABELS.shortcuts}>
      <li>
        <PanelLink to="/documents" icon={<FileText />} onClick={onNavigate}>
          {SHELL_LABELS.allDocuments}
        </PanelLink>
      </li>
      <li>
        <PanelLink to="/activity" icon={<Clock3 />} onClick={onNavigate}>
          {SHELL_LABELS.activity}
        </PanelLink>
      </li>
      <li>
        <PanelLink to="/storage" icon={<HardDrive />} onClick={onNavigate}>
          {SHELL_LABELS.storage}
        </PanelLink>
      </li>
      <li>
        <PanelLink to="/models" icon={<Cpu />} onClick={onNavigate}>
          {SHELL_LABELS.models}
        </PanelLink>
      </li>
    </Group>
    <FolderGroup onNavigate={onNavigate} />
  </>
)

/** The links of the context panel, per section. Rendered inline or in a drawer. */
const ContextPanelContent = ({ section, onNavigate }: ContextPanelContentProps) => (
  <div className={styles.panelBody}>
    {section === 'home' ? <HomeNav onNavigate={onNavigate} /> : null}
    {section === 'documents' ? <LibraryNav onNavigate={onNavigate} /> : null}
    {section === 'activity' ? <ActivityNav onNavigate={onNavigate} /> : null}
    {section === 'models' ? <ModelsNav onNavigate={onNavigate} /> : null}
    {section === 'tools' ? <ToolsNav onNavigate={onNavigate} /> : null}
    {section === 'settings' ? <SettingsNav onNavigate={onNavigate} /> : null}
  </div>
)

export default ContextPanelContent
