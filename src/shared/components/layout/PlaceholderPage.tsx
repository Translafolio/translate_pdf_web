import { Sparkles } from 'lucide-react'
import Card from '../ui/Card'
import EmptyState from '../ui/EmptyState'
import PageHeader from './PageHeader'

export type PlaceholderPageProps = {
  title: string
  description?: string
}

const COMING_SOON_TITLE = 'Coming soon'
const COMING_SOON_TEXT = 'This page arrives in an upcoming update.'

/** Stands in for a page that a later phase of PLAN.md builds. */
const PlaceholderPage = ({ title, description }: PlaceholderPageProps) => (
  <>
    <PageHeader title={title} description={description} />
    <Card>
      <EmptyState icon={<Sparkles />} title={COMING_SOON_TITLE} description={COMING_SOON_TEXT} />
    </Card>
  </>
)

export default PlaceholderPage
