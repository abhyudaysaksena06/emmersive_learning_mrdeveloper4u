import { reactDocs } from './sites.js'

const learn = (page) => reactDocs(`learn/${page}`)

export default {
  cheats: [
    {
      title: 'Start a project',
      rows: [
        ['npm create vite@latest my-app -- --template react', 'Make a new React app'],
        ['npm install', 'Download what the project needs. Run it once.'],
        ['npm run dev', 'Start the app and reload it as you save'],
        ['npm run build', 'Make the files you put online, in dist/'],
      ],
    },
    {
      title: 'JSX',
      rows: [
        ['function Card() { return <p>Hi</p> }', 'A component. Its name starts with a capital letter.'],
        ['<Card title="Hi" count={3} />', 'Use it. Text goes in quotes, everything else in { }.'],
        ['className and htmlFor', 'Used in place of class and for'],
        ['<> … </>', 'Groups elements without adding a tag'],
        ['style={{ color: "red" }}', 'Inline style is an object, so it has two pairs of brackets'],
      ],
    },
    {
      title: 'Props',
      rows: [
        ['function Card({ title, children })', 'Read the props. children is what goes between the tags.'],
        ['{ size = "small" }', 'A value to use when none is given'],
        ['<Card {...book} />', 'Pass every value in an object as a prop'],
        ['onSelect={() => pick(id)}', 'Pass a function so a child can tell its parent something'],
      ],
    },
    {
      title: 'State',
      rows: [
        ['const [count, setCount] = useState(0)', 'A value that redraws the component when it changes'],
        ['setCount(c => c + 1)', 'Use this form when the new value depends on the old one'],
        ['setUser({ ...user, name })', 'Change an object by making a copy'],
        ['setItems([...items, item])', 'Add to a list'],
        ['setItems(items.filter(i => i.id !== id))', 'Remove from a list'],
        ['setItems(items.map(i => i.id === id ? { ...i, done: true } : i))', 'Change one item in a list'],
      ],
    },
    {
      title: 'Showing things',
      rows: [
        ['{open && <Menu />}', 'Show it only when open is true. Watch out for the number 0.'],
        ['{user ? <Home /> : <Login />}', 'Show one or the other'],
        ['{items.map(i => <li key={i.id}>{i.name}</li>)}', 'Show a list. The key is a stable id, not the index.'],
        ['<input value={text} onChange={e => setText(e.target.value)} />', 'A field whose text lives in state'],
      ],
    },
    {
      title: 'Effects and other hooks',
      rows: [
        ['useEffect(() => { … }, [id])', 'Runs after drawing, and again when id changes'],
        ['useEffect(() => { … }, [])', 'Runs when the component first appears'],
        ['return () => clearInterval(timer)', 'Clean up. Goes at the end of the effect.'],
        ['const input = useRef(null)', 'Reach a real element, or keep a value without redrawing'],
        ['const theme = useContext(ThemeContext)', 'Read a value shared by a component higher up'],
      ],
    },
  ],
  fixes: [
    {
      see: 'Too many re-renders. React limits the number of renders to prevent an infinite loop.',
      why: 'You set state while drawing, often with `onClick={setOpen(true)}`, which runs at once.',
      fix: 'Pass a function: `onClick={() => setOpen(true)}`.',
      url: learn('responding-to-events'),
    },
    {
      see: 'Each child in a list should have a unique "key" prop.',
      why: 'React needs a stable name for each item so it can tell them apart.',
      fix: 'Put `key={item.id}` on the outermost element inside `map`. An index causes bugs when the list changes order.',
      url: learn('rendering-lists'),
    },
    {
      see: 'Objects are not valid as a React child',
      why: 'You put a whole object or a date inside `{ }`.',
      fix: 'Show one value from it, such as `{user.name}`, or turn it into text.',
      url: learn('javascript-in-jsx-with-curly-braces'),
    },
    {
      see: 'The value is still the old one just after I set it.',
      why: 'Setting state asks for a new drawing. The variable in this one does not change.',
      fix: 'Keep the new value in a variable and use that, or use `setCount(c => c + 1)`.',
      url: learn('state-as-a-snapshot'),
    },
    {
      see: 'I changed the array, but the page did not update.',
      why: '`push` and `sort` change the same array, so React thinks nothing is new.',
      fix: 'Give React a new array: `setItems([...items, item])`.',
      url: learn('updating-arrays-in-state'),
    },
    {
      see: 'My effect runs twice.',
      why: 'In development, Strict Mode runs effects an extra time to reveal missing clean-up. The live site does not.',
      fix: 'Do not turn it off. Return a clean-up function from the effect.',
      url: learn('synchronizing-with-effects'),
    },
    {
      see: 'My effect runs forever.',
      why: 'It changes something in its own dependency list, or that list has an object you make anew on each draw.',
      fix: 'Depend on simple values such as `user.id`. Often you do not need the effect at all.',
      url: learn('you-might-not-need-an-effect'),
    },
    {
      see: 'Rendered more hooks than during the previous render.',
      why: 'A hook is inside an `if`, a loop, or after an early `return`.',
      fix: 'Move all hooks to the top of the component and put the condition inside or after them.',
      url: reactDocs('reference/rules/rules-of-hooks'),
    },
    {
      see: 'A component is changing an uncontrolled input to be controlled.',
      why: 'The input’s `value` started as `undefined`.',
      fix: 'Start the state with `""`.',
      url: reactDocs('reference/react-dom/components/input'),
    },
    {
      see: 'A 0 appears on the page.',
      why: '`{items.length && <List />}` shows the 0 when the list is empty.',
      fix: 'Write `{items.length > 0 && <List />}`.',
      url: learn('conditional-rendering'),
    },
  ],
  links: [
    { kind: 'Look it up', title: 'React: learn', url: reactDocs('learn'), note: 'The official guide, with exercises on each page.' },
    { kind: 'Look it up', title: 'React: reference', url: reactDocs('reference/react'), note: 'Every hook, with its common mistakes at the bottom of the page.' },
    { kind: 'Look it up', title: 'Vite: features', url: 'https://vite.dev/guide/features', note: 'What the tool that runs your app can do.' },
    { kind: 'Practise', title: 'React: tic-tac-toe', url: learn('tutorial-tic-tac-toe'), note: 'The official first project. Good practice for state.' },
    { kind: 'Practise', title: 'React: thinking in React', url: learn('thinking-in-react'), note: 'Turn a design into components step by step. Read it before your own project.' },
    { kind: 'Tools', title: 'React Developer Tools', url: learn('react-developer-tools'), note: 'A browser add-on that shows the props and state of every component.' },
    { kind: 'Tools', title: 'HTML to JSX', url: 'https://transform.tools/html-to-jsx', note: 'Paste HTML and get JSX.' },
    { kind: 'Go further', title: 'You might not need an effect', url: learn('you-might-not-need-an-effect'), note: 'Clears up the most common mistake in React code.' },
    { kind: 'Go further', title: 'React Router', url: 'https://reactrouter.com/start/declarative/installation', note: 'Pages and links in a React app.' },
    { kind: 'Go further', title: 'TanStack Query', url: 'https://tanstack.com/query/latest/docs/framework/react/overview', note: 'Loads, caches and refreshes data from a server.' },
    { kind: 'Go further', title: 'React Testing Library', url: 'https://testing-library.com/docs/react-testing-library/intro/', note: 'Test components the way a person uses them.' },
    { kind: 'Go further', title: 'React with TypeScript', url: learn('typescript'), note: 'How to add types to props, state and events.' },
  ],
  projects: [
    {
      title: 'A flash card app', level: 'Starter',
      brief: 'Cards with a question on the front and an answer on the back. Use it to study this track.',
      must: ['Add, flip and delete cards', 'A count of cards known and cards left', 'Components in their own files, each with one job', 'Cards flip with a real button, so the keyboard works'],
      stretch: 'Shuffle the deck and show the cards you miss more often.',
    },
    {
      title: 'A film finder', level: 'Next step',
      brief: 'Search any free public API for films, books or games, and keep a list of favourites.',
      must: ['Loading, empty and error states', 'Slow old answers never replace new ones', 'A page for each item, with its own address', 'Favourites survive a reload', 'One custom hook of your own'],
      stretch: 'Keep the search and filters in the page address.',
    },
    {
      title: 'A budget dashboard', level: 'Portfolio',
      brief: 'Record income and spending, set limits and see where the money goes.',
      must: ['Forms with helpful errors next to each field', 'Filters by month and category', 'Totals worked out from the data, not stored twice', 'Tests for the sums and for one full journey', 'Published, with a README that explains your choices'],
      stretch: 'Import a CSV file from a bank and handle bad rows.',
    },
  ],
  lessons: {
    'vite-setup': [['Vite: getting started', 'https://vite.dev/guide/'], ['React Developer Tools', learn('react-developer-tools')]],
    'jsx-components': [['React: your first component', learn('your-first-component')], ['React: writing markup with JSX', learn('writing-markup-with-jsx')]],
    props: [['React: passing props', learn('passing-props-to-a-component')]],
    usestate: [['React: state, a component’s memory', learn('state-a-components-memory')], ['React: updating arrays in state', learn('updating-arrays-in-state')]],
    'conditional-lifting': [['React: conditional rendering', learn('conditional-rendering')], ['React: sharing state', learn('sharing-state-between-components')]],
    useeffect: [['React: synchronising with effects', learn('synchronizing-with-effects')], ['React: you might not need an effect', learn('you-might-not-need-an-effect')]],
    'react-todo': [['React: thinking in React', learn('thinking-in-react')], ['React: tic-tac-toe', learn('tutorial-tic-tac-toe')]],
    'router-structure': [['React Router: routing', 'https://reactrouter.com/start/declarative/routing'], ['React Router: navigating', 'https://reactrouter.com/start/declarative/navigating']],
  },
}
