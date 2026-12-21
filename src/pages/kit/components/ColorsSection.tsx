import Card from '../../../shared/components/ui/Card'
import { GRADIENTS, SWATCH_GROUPS, TYPE_SAMPLES } from '../models/kitSamples'
import styles from '../KitPage.module.css'
import KitSection from './KitSection'

const COLORS_TITLE = 'Color tokens'
const GRADIENTS_TITLE = 'Gradients'
const TYPE_TITLE = 'Type scale · Outfit'

export const ColorsSection = () => (
  <KitSection title={COLORS_TITLE} wide>
    <div className={styles.swatchGroups}>
      {SWATCH_GROUPS.map((group) => (
        <Card key={group.id} className={styles.stack}>
          <h3>{group.title}</h3>
          <ul className={styles.swatches}>
            {group.swatches.map((swatch) => (
              <li key={swatch.token} className={styles.swatch}>
                <span className={styles.swatchColor} style={{ background: `var(${swatch.token})` }} />
                <span className={styles.swatchToken}>{swatch.token}</span>
                <span>{swatch.hex}</span>
                {swatch.note ? <span className={styles.caption}>{swatch.note}</span> : null}
              </li>
            ))}
          </ul>
        </Card>
      ))}
    </div>
  </KitSection>
)

export const GradientsSection = () => (
  <KitSection title={GRADIENTS_TITLE}>
    {GRADIENTS.map((gradient) => (
      <div key={gradient.token} className={styles.stack}>
        <span className={styles.gradient} style={{ background: `var(${gradient.token})` }} />
        <span className={styles.caption}>
          {gradient.token} · {gradient.note}
        </span>
      </div>
    ))}
  </KitSection>
)

export const TypeSection = () => (
  <KitSection title={TYPE_TITLE}>
    {TYPE_SAMPLES.map((sample) => (
      <div key={sample.token} className={styles.typeRow}>
        <span className={styles.caption}>{sample.token}</span>
        <span style={{ fontSize: `var(${sample.token})` }}>{sample.label}</span>
      </div>
    ))}
  </KitSection>
)
