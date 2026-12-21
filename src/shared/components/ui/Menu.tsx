import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import { Fragment, type ReactNode } from 'react'
import styles from './overlay.module.css'

export type MenuItem = {
  id: string
  label: string
  icon?: ReactNode
  onSelect: () => void
  tone?: 'default' | 'danger'
  disabled?: boolean
  /** Draws a divider above this item. */
  separatorBefore?: boolean
}

export type MenuProps = {
  /** The button that opens the menu. Give it an accessible name. */
  trigger: ReactNode
  items: MenuItem[]
  align?: 'start' | 'center' | 'end'
  /** Non-interactive content above the items, such as who is signed in. */
  heading?: ReactNode
}

const Menu = ({ trigger, items, align = 'end', heading }: MenuProps) => (
  <DropdownMenu.Root>
    <DropdownMenu.Trigger asChild>{trigger}</DropdownMenu.Trigger>
    <DropdownMenu.Portal>
      <DropdownMenu.Content align={align} sideOffset={6} collisionPadding={12} className={styles.content}>
        {heading ? (
          <>
            <DropdownMenu.Label className={styles.menuHeading}>{heading}</DropdownMenu.Label>
            <DropdownMenu.Separator className={styles.separator} />
          </>
        ) : null}
        {items.map((item) => (
          <Fragment key={item.id}>
            {item.separatorBefore ? <DropdownMenu.Separator className={styles.separator} /> : null}
            <DropdownMenu.Item
              className={styles.item}
              data-tone={item.tone ?? 'default'}
              disabled={item.disabled}
              onSelect={item.onSelect}
            >
              {item.icon ? (
                <span className={styles.itemIcon} aria-hidden="true">
                  {item.icon}
                </span>
              ) : null}
              {item.label}
            </DropdownMenu.Item>
          </Fragment>
        ))}
      </DropdownMenu.Content>
    </DropdownMenu.Portal>
  </DropdownMenu.Root>
)

export default Menu
