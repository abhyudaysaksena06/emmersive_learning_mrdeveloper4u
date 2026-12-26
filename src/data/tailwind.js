import { setupPhilosophy, coreUtilities, spacingSizing, typography, colorEffects, oneOffValues } from './tailwind/basics.js'
import { flexGrid, gridPlacement, positionLayers, imagesMedia, responsiveDark, containerQueries } from './tailwind/layout.js'
import { variants, groupPeerHas, formStyles, ariaDataStates, motion, accessibleUi } from './tailwind/states.js'
import { designSystem, themeSwitch, customUtilities, componentVariants, reactComponents, shadcnUi } from './tailwind/system.js'
import { buildNavbar, buildLanding, buildDashboard, buildDataList, buildOverlays, designToCode } from './tailwind/interfaces.js'
import { debugging, tooling, upgradeV4, longText } from './tailwind/production.js'
import { projectPlan, projectTokens, projectComponents, projectInteractive, projectShip } from './tailwind/project.js'

// Everything needs only HTML, CSS and a little JavaScript, except the React lessons and the project.
export default {
  id: 'tailwind',
  name: 'Tailwind CSS',
  color: 'tailwind',
  emoji: '🌊',
  tagline: 'Design at the speed of thought with utility classes.',
  level: 'Beginner (after CSS) → Portfolio project (needs React)',
  modules: [
    { title: 'The utility-first mindset', lessons: [setupPhilosophy, coreUtilities, spacingSizing, typography, colorEffects, oneOffValues] },
    { title: 'Layout on every screen', lessons: [flexGrid, gridPlacement, positionLayers, imagesMedia, responsiveDark, containerQueries] },
    { title: 'States, motion & accessibility', lessons: [variants, groupPeerHas, formStyles, ariaDataStates, motion, accessibleUi] },
    { title: 'Your own design system', lessons: [designSystem, themeSwitch, customUtilities, componentVariants, reactComponents, shadcnUi] },
    { title: 'Build real interfaces', lessons: [buildNavbar, buildLanding, buildDashboard, buildDataList, buildOverlays, designToCode] },
    { title: 'Work on real projects', lessons: [debugging, tooling, upgradeV4, longText] },
    { title: 'Final project: a component kit', lessons: [projectPlan, projectTokens, projectComponents, projectInteractive, projectShip] },
  ],
}
