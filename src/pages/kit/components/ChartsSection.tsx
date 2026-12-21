import AreaChart from '../../../shared/components/ui/AreaChart'
import BarChart from '../../../shared/components/ui/BarChart'
import Gauge from '../../../shared/components/ui/Gauge'
import { COMPLETED_RUNS, PAGES_PER_DAY, STORAGE_SEGMENTS } from '../models/kitSamples'
import KitSection from './KitSection'

const STORAGE_MAX = 5

export const StorageSection = () => (
  <KitSection title="Storage overview">
    <Gauge segments={STORAGE_SEGMENTS} max={STORAGE_MAX} centerValue="86%" centerCaption="4.3 GB / 5 GB" />
  </KitSection>
)

export const PagesSection = () => (
  <KitSection title="Pages translated">
    <BarChart
      caption="Pages translated per day"
      labelHeader="Day"
      valueHeader="Pages"
      data={PAGES_PER_DAY}
      highlightId="thu"
    />
  </KitSection>
)

export const CompletedSection = () => (
  <KitSection title="Completed runs">
    <AreaChart
      caption="Completed runs per week"
      labelHeader="Week"
      valueHeader="Runs"
      data={COMPLETED_RUNS}
      highlightId="w4"
      ticks={4}
    />
  </KitSection>
)
