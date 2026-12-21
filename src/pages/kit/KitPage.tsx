import { Link } from '@tanstack/react-router'
import Logo from '../../shared/components/brand/Logo'
import { buttonClasses } from '../../shared/components/ui/buttonClasses'
import ButtonsSection from './components/ButtonsSection'
import { CompletedSection, PagesSection, StorageSection } from './components/ChartsSection'
import ChipsSection from './components/ChipsSection'
import { ColorsSection, GradientsSection, TypeSection } from './components/ColorsSection'
import FeedbackSection from './components/FeedbackSection'
import FieldsSection from './components/FieldsSection'
import OverlaysSection from './components/OverlaysSection'
import ProgressSection from './components/ProgressSection'
import TableSection from './components/TableSection'
import styles from './KitPage.module.css'

const TITLE = 'UI kit'
const SUBTITLE = 'Every token and shared component, for visual review. Development builds only.'
const BACK_LABEL = 'Back to app'

/** Dev-only review page for PLAN.md Phase 1. */
const KitPage = () => (
  <div className={styles.page}>
    <div className={styles.frame}>
      <main className={styles.shell}>
        <header className={styles.header}>
          <div className={styles.heading}>
            <Logo size={44} />
            <div>
              <h1 className={styles.title}>{TITLE}</h1>
              <p className={styles.subtitle}>{SUBTITLE}</p>
            </div>
          </div>
          <Link to="/" className={buttonClasses()}>
            {BACK_LABEL}
          </Link>
        </header>
        <div className={styles.grid}>
          <ColorsSection />
          <GradientsSection />
          <TypeSection />
          <ButtonsSection />
          <ChipsSection />
          <FieldsSection />
          <OverlaysSection />
          <FeedbackSection />
          <ProgressSection />
          <StorageSection />
          <PagesSection />
          <CompletedSection />
          <TableSection />
        </div>
      </main>
    </div>
  </div>
)

export default KitPage
