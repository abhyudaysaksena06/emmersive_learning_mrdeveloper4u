import { variablesTypes, functions, stringsNumbers, todoProject, asyncAwait, fetchApi, modules } from './javascript/essentials.js'
import { conditionalsLoops, arraysObjects, dom, events } from './javascript/basics.js'
import { operatorsTruthiness, destructuringSpread, scopeClosures, copiesReferences, objectsClasses } from './javascript/foundations.js'
import { sortingNested, mapSet, datesNumbers, textPatterns } from './javascript/data.js'
import { readingErrors, devtoolsBreakpoints, errorHandling } from './javascript/bugs.js'
import { eventDelegation, formsSafeRendering, storageUrls, keyboardWidgets } from './javascript/browser.js'
import { eventLoop, parallelRequests, sendingDataAuth, requestStates } from './javascript/apis.js'
import { npmViteLinting, unitTests, browserTests } from './javascript/team.js'
import { tsBasics, tsUnionsApi, tsConvert } from './javascript/typescript.js'
import { projectPlan, projectData, projectInterface, projectLoading, projectShip } from './javascript/project.js'

export default {
  id: 'javascript',
  name: 'JavaScript',
  color: 'js',
  emoji: '⚡',
  tagline: 'The language that makes the web think, react, and move.',
  level: 'Beginner → Portfolio project',
  modules: [
    {
      title: 'Language fundamentals',
      lessons: [
        variablesTypes,
        conditionalsLoops,
        operatorsTruthiness,
        functions,
        stringsNumbers,
        arraysObjects,
      ],
    },
    {
      title: 'Deeper into the language',
      lessons: [destructuringSpread, scopeClosures, copiesReferences, objectsClasses],
    },
    {
      title: 'Working with real data',
      lessons: [sortingNested, mapSet, datesNumbers, textPatterns],
    },
    {
      title: 'Finding & fixing bugs',
      lessons: [readingErrors, devtoolsBreakpoints, errorHandling],
    },
    {
      title: 'JavaScript in the browser',
      lessons: [
        dom,
        events,
        todoProject,
        eventDelegation,
        formsSafeRendering,
        storageUrls,
        keyboardWidgets,
      ],
    },
    {
      title: 'Async JavaScript & APIs',
      lessons: [
        asyncAwait,
        fetchApi,
        eventLoop,
        parallelRequests,
        sendingDataAuth,
        requestStates,
        modules,
      ],
    },
    {
      title: 'Working like a team',
      lessons: [npmViteLinting, unitTests, browserTests],
    },
    {
      title: 'TypeScript',
      lessons: [tsBasics, tsUnionsApi, tsConvert],
    },
    {
      title: 'Final project: job application tracker',
      lessons: [projectPlan, projectData, projectInterface, projectLoading, projectShip],
    },
  ],
}
