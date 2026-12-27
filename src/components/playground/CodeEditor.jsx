import { useEffect, useRef, useState } from 'react'
import Editor, { loader } from '@monaco-editor/react'

const LANGS = { html: 'html', css: 'css', js: 'javascript', jsx: 'javascript', ts: 'typescript', tsx: 'typescript', json: 'json' }
const langOf = (name) => LANGS[name.split('.').pop()] ?? 'plaintext'

// Each open file counts as part of one program for the editor, so names used in two
// missions would clash, and it knows no types for React or Three.js. Keep only its
// syntax checks; diagnose.js explains the rest.
// The TypeScript lessons are the exception: seeing type errors is their point, and each is one
// .ts file next to files that are `given`.
const setUp = (monaco, id, file, given) => {
  const ts = monaco.typescript ?? monaco.languages.typescript
  const showTypes = /(?<!\.(spec|test))\.ts$/.test(file) // test libraries come without types here
  for (const defaults of [ts?.javascriptDefaults, ts?.typescriptDefaults]) {
    defaults?.setDiagnosticsOptions({ noSemanticValidation: !showTypes, noSuggestionDiagnostics: true })
  }
  if (!showTypes || !ts) return
  ts.typescriptDefaults.setCompilerOptions({
    strict: true, noEmit: true, allowNonTsExtensions: true, moduleDetection: 3, // every file is a module
    target: ts.ScriptTarget.ESNext, module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.NodeJs,
  })
  ts.typescriptDefaults.setExtraLibs([
    { filePath: 'file:///lesson-types.d.ts', content: `
      declare module '*.css'
      interface ImportMeta { env: Record<string, string> }` },
    ...Object.entries(given ?? {}).filter(([name]) => name.endsWith('.ts'))
      .map(([name, content]) => ({ content, filePath: monaco.Uri.parse(`${id}/${name}`).toString() })),
  ])
}

const isTouch = () => window.matchMedia('(pointer: coarse)').matches && window.innerWidth < 1024

const KEYS = ['<', '>', '/', '=', '"', "'", '{', '}', '(', ')', '[', ']', ';', ':', '.', '#', '`', '$', '=>']

// A plain text box, for phones (where the full editor fights the on-screen keyboard) and
// for when the full editor can't be downloaded.
function SimpleEditor({ value, onChange, label, jumpTo }) {
  const ref = useRef(null)

  // execCommand keeps the browser's own undo working, which setting the value would clear
  const type = (text) => { ref.current.focus(); document.execCommand('insertText', false, text) }

  useEffect(() => {
    if (!jumpTo) return
    const start = ref.current.value.split('\n').slice(0, jumpTo.line - 1).join('\n').length + (jumpTo.line > 1 ? 1 : 0)
    ref.current.focus()
    ref.current.setSelectionRange(start, start)
    ref.current.scrollTop = Math.max(0, (jumpTo.line - 4) * 24)
  }, [jumpTo])

  const onKeyDown = (e) => {
    if (e.key !== 'Enter' || e.ctrlKey || e.metaKey || e.nativeEvent.isComposing) return
    const line = value.slice(0, e.target.selectionStart).split('\n').at(-1)
    const indent = line.match(/^\s*/)[0] + (/[{([]\s*$/.test(line) ? '  ' : '')
    if (!indent) return
    e.preventDefault()
    type('\n' + indent)
  }

  return (
    <div className="flex h-full flex-col">
      <textarea ref={ref} value={value} onChange={e => onChange(e.target.value)} onKeyDown={onKeyDown} aria-label={label}
        spellCheck={false} autoCapitalize="off" autoCorrect="off" autoComplete="off" wrap="off"
        className="slim-scroll min-h-0 flex-1 resize-none bg-code p-3 font-mono text-base leading-6 text-[#ddd5c5] outline-none lg:text-sm" />
      <div className="code-scroll flex shrink-0 gap-1 overflow-x-auto border-t border-[#3a2f27] bg-code2 p-1.5" aria-label="Insert a symbol" role="group">
        {KEYS.map(k => (
          <button key={k} type="button" onPointerDown={e => e.preventDefault()} onClick={() => type(k)}
            className="min-h-10 min-w-10 shrink-0 rounded bg-code px-2 font-mono text-base text-[#ddd5c5]">{k}</button>
        ))}
      </div>
    </div>
  )
}

// jumpTo: { line } moves the cursor there; pass a new object to jump again.
// given: { name: code } of files that the learner's TypeScript file imports.
export default function CodeEditor({ id, file, value, onChange, onCheck, problems, jumpTo, onReady, given }) {
  const [simple, setSimple] = useState(isTouch)
  const [editor, setEditor] = useState(null)
  const [monaco, setMonaco] = useState(null)
  const check = useRef(onCheck)
  const typed = useRef(new Set()) // what the editor has reported since `value` last caught up
  useEffect(() => { check.current = onCheck }, [onCheck])

  useEffect(() => {
    if (simple) return
    let gone = false
    loader.init().catch((err) => { if (!gone && err?.type !== 'cancelation') setSimple(true) })
    return () => { gone = true }
  }, [simple])

  // The editor owns the text while someone types. During fast typing `value` lags a few keys
  // behind, and putting that back would throw letters away, so only take over text that came
  // from somewhere else, such as a solution or another device.
  useEffect(() => {
    if (!editor) return
    if (editor.getValue() === value) typed.current.clear()
    else if (!typed.current.has(value)) {
      editor.executeEdits('replace', [{ range: editor.getModel().getFullModelRange(), text: value }])
      editor.pushUndoStop()
    }
  }, [editor, file, value])

  useEffect(() => {
    const model = editor?.getModel()
    if (!model || !monaco) return
    // JavaScript mistakes are already underlined by the editor itself
    monaco.editor.setModelMarkers(model, 'diagnose', problems.filter(p => p.file === file && !/\.[jt]sx?$/.test(file)).map(p => ({
      startLineNumber: p.line, endLineNumber: p.line,
      startColumn: model.getLineFirstNonWhitespaceColumn(p.line) || 1, endColumn: model.getLineMaxColumn(p.line),
      message: p.message, severity: monaco.MarkerSeverity.Warning,
    })))
  }, [editor, monaco, problems, file, value])

  useEffect(() => {
    if (!editor || !jumpTo) return
    editor.revealLineInCenter(jumpTo.line)
    editor.setPosition({ lineNumber: jumpTo.line, column: 1 })
    editor.focus()
  }, [editor, jumpTo])

  if (simple) return <SimpleEditor key={file} value={value} onChange={onChange} label={`Code, ${file}`} jumpTo={jumpTo} />

  return (
    <Editor
      height="100%"
      path={`${id}/${file}`}
      language={langOf(file)}
      defaultValue={value}
      onChange={(v = '') => { typed.current.add(v); onChange(v) }}
      theme="vs-dark"
      beforeMount={(m) => setUp(m, id, file, given)}
      onMount={(ed, m) => {
        setEditor(ed)
        setMonaco(m)
        ed.addCommand(m.KeyMod.CtrlCmd | m.KeyCode.Enter, () => check.current())
        onReady?.({ tidy: () => ed.getAction('editor.action.formatDocument')?.run() })
      }}
      options={{
        minimap: { enabled: false },
        fontSize: 14,
        fontFamily: 'JetBrains Mono, monospace',
        scrollBeyondLastLine: false,
        automaticLayout: true,
        padding: { top: 12 },
        tabSize: 2,
        wordWrap: 'on',
        scrollbar: { alwaysConsumeMouseWheel: false }, // at its end, the page scrolls on
        ariaLabel: `Code, ${file}. Press Control M to let the Tab key leave the editor.`,
      }}
    />
  )
}
