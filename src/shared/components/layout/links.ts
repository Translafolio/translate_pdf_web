import { createLink } from '@tanstack/react-router'
import { PanelAnchor, RailAnchor, TabAnchor } from './linkAnchors'

/** Typed router links styled for the rail, the context panel and the bottom tabs. */
export const RailLink = createLink(RailAnchor)
export const PanelLink = createLink(PanelAnchor)
export const TabLink = createLink(TabAnchor)
