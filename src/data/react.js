import { viteSetup, jsxComponents, props, childrenComposition, listsKeys, stylingComponents } from './react/components.js'
import { usestate, eventsHandlers, stateUpdates, objectsArraysState, conditionalLifting, choosingState } from './react/state.js'
import { formsControlled, formsValidation, formActions } from './react/forms.js'
import { useeffect, effectCleanup, refs, noEffectNeeded, fetchingStates, reactTodo } from './react/effects.js'
import { customHooks, usereducer, contextLesson, externalStores, componentPatterns } from './react/sharing.js'
import { routerStructure, nestedRoutes, urlState, protectedRoutes } from './react/routing.js'
import { tanstackQuery, queryMutations, errorsSuspense, optimisticUi } from './react/server.js'
import { tsProps, tsHooks, tsData } from './react/typescript.js'
import { accessibleComponents, testingComponents, testingAsync, debuggingReact, slowRenders, codeSplitting } from './react/quality.js'
import { envDeploy, nextjsIntro, interviewReact } from './react/ship.js'
import { dashboardPlan, dashboardData, dashboardList, dashboardEdit, dashboardShip } from './react/project.js'

export default {
  id: 'react',
  name: 'React + Vite',
  color: 'react',
  emoji: '⚛️',
  tagline: 'Build interfaces from reusable, stateful components.',
  level: 'Beginner (after JS) → Portfolio project',
  modules: [
    {
      title: 'Thinking in components',
      lessons: [viteSetup, jsxComponents, props, childrenComposition, listsKeys, stylingComponents],
    },
    {
      title: 'State & interactivity',
      lessons: [usestate, eventsHandlers, stateUpdates, objectsArraysState, conditionalLifting, choosingState],
    },
    {
      title: 'Forms',
      lessons: [formsControlled, formsValidation, formActions],
    },
    {
      title: 'Beyond the component',
      lessons: [useeffect, effectCleanup, refs, noEffectNeeded, fetchingStates, reactTodo],
    },
    {
      title: 'Sharing logic & data',
      lessons: [customHooks, usereducer, contextLesson, externalStores, componentPatterns],
    },
    {
      title: 'Routing',
      lessons: [routerStructure, nestedRoutes, urlState, protectedRoutes],
    },
    {
      title: 'Server data',
      lessons: [tanstackQuery, queryMutations, errorsSuspense, optimisticUi],
    },
    {
      title: 'TypeScript with React',
      lessons: [tsProps, tsHooks, tsData],
    },
    {
      title: 'Quality',
      lessons: [accessibleComponents, testingComponents, testingAsync, debuggingReact, slowRenders, codeSplitting],
    },
    {
      title: 'Ship & get hired',
      lessons: [envDeploy, nextjsIntro, interviewReact],
    },
    {
      title: 'Final project: team dashboard',
      lessons: [dashboardPlan, dashboardData, dashboardList, dashboardEdit, dashboardShip],
    },
  ],
}
