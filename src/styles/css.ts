import { defaultSystem, type SystemStyleObject } from '@chakra-ui/react'
import { css as emotion } from '@emotion/css'

/** Resolve Chakra props for native elements, TanStack links and Radix slots. */
export const css = (style: SystemStyleObject) => emotion(defaultSystem.css(style))

/** Preserve the nested style type when a selector references another generated class. */
export const selector = (key: string, style: SystemStyleObject): SystemStyleObject => ({ [key]: style })
