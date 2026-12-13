import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { SCENE } from './scene.js'

// A dark look with a cyan accent, for the holographic display behind it.
const { theme, problems } = makeColors({
  label: 'Holo HUD',
  only: 'dark',
  roles: { accent: '#3fd8ff', danger: '#ff5f6d', success: '#45e39a', warning: '#ffb347', pro: '#a78bff' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#050b14',
        'surface-1': '#0a1420',
        'surface-2': '#0e1a28',
        'surface-3': '#122030',
        'text-primary': '#e8f6ff',
        'text-secondary': '#bdd3e2',
        'text-muted': '#8fa9bd',
      },
    },
  },
})

const LOOK: ThemeSetArgs = {
  colors: theme,
  // Always dark, so the app's light mode can't leave it white.
  overrideColorScheme: 'dark',
  backdrop: { scene: 'holo-hud', glass: { blur: 14, tint: '#050b14', opacity: 0.6 } },
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))
    if (unpainted !== undefined) {
      $.ui.log(unpainted)
    }
    const set = await $.theme.set(LOOK)
    if (!set.isDrawn) {
      $.ui.log(set.reason)
    }
    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }
    const { Svg } = $.ui.resolve(e)
    return <Svg source={SCENE} alt="양쪽에 움직이는 홀로그램 계기판이 있는 어두운 화면" />
  })
}
