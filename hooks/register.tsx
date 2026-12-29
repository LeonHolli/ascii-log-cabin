import type { Register } from 'claude-code'

import { makeColors } from './make-colors.js'
import { SCENE } from './scene'

export const colors = makeColors({
  label: 'ASCII Log Cabin',
  only: 'dark',
  roles: { accent: '#f08a2c', danger: '#e5534b', success: '#4fb886', warning: '#e0a83a', pro: '#8fa2f0' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#0b0a12',
        'surface-1': '#12101a',
        'surface-2': '#191622',
        'surface-3': '#201c2a',
        'text-primary': '#f3ebe2',
        'text-secondary': '#d2c7bd',
        'text-muted': '#aea39b',
      },
    },
  },
})

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.theme.set({
      colors: colors.theme,
      backdrop: { scene: 'cabin', glass: { blur: 14, tint: '#0b0a12', opacity: 0.74 } },
      overrideColorScheme: 'dark',
    })

    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.plugin !== 'ascii-log-cabin') return next(e)
    const { Shader, Svg } = $.ui.resolve(e)

    // The room is a still picture; the graphics card moves the fire, snow, steam and cat
    return (
      <Shader module="./motion.ts">
        <Svg source={SCENE} alt="Log cabin with a fireplace, a sleeping cat and a snowy window" />
      </Shader>
    )
  })
}
