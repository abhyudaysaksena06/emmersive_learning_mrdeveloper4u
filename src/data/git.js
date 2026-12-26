import { whatIsGit, terminalBasics, setupConfig, firstRepo, goodCommits, gitignore } from './git/start.js'
import { readingHistory, searchingHistory, renameDelete, howGitWorks } from './git/history.js'
import { branches, merging, harderConflicts, stash, rebase, interactiveRebase, cherryPick } from './git/branching.js'
import { undo, resetExplained, reflog, undoMerge, leakedSecret, bisect } from './git/rescue.js'
import { signingIn, remotes, fetchPull, remoteBranches, forksUpstream, repoReadme } from './git/github.js'
import { issues, pullRequests, codeReview, mergeStrategies, protectedMain, openSource } from './git/team.js'
import { actionsCi, redChecks, actionsDeploy, tagsReleases, hooks, bigRepos, gitInEditor } from './git/automation.js'
import { projectPlan, projectWorkflow, projectConflict, projectRelease, interviewReady } from './git/project.js'

export default {
  id: 'git',
  name: 'Git & GitHub',
  color: 'git',
  emoji: '🌱',
  tagline: 'Version control — the first superpower every developer earns.',
  level: 'Beginner → Team-ready',
  modules: [
    { title: 'First steps', lessons: [whatIsGit, terminalBasics, setupConfig, firstRepo, goodCommits, gitignore] },
    { title: 'Reading the history', lessons: [readingHistory, searchingHistory, renameDelete, howGitWorks] },
    { title: 'Branches: parallel universes', lessons: [branches, merging, harderConflicts, stash, rebase, interactiveRebase, cherryPick] },
    { title: 'Undo & rescue', lessons: [undo, resetExplained, reflog, undoMerge, leakedSecret, bisect] },
    { title: 'GitHub: your code online', lessons: [signingIn, remotes, fetchPull, remoteBranches, forksUpstream, repoReadme] },
    { title: 'Working in a team', lessons: [issues, pullRequests, codeReview, mergeStrategies, protectedMain, openSource] },
    { title: 'Automation & everyday tools', lessons: [actionsCi, redChecks, actionsDeploy, tagsReleases, hooks, bigRepos, gitInEditor] },
    { title: 'Final project & job-ready', lessons: [projectPlan, projectWorkflow, projectConflict, projectRelease, interviewReady] },
  ],
}
