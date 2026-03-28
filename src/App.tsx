import { useState, useEffect, useRef, useCallback } from 'react'
import './App.css'
import { ParticleCanvas } from './Background'

/* ── KoroFileHeader ── */
const FILE_HEADER = [
  '/**',
  ' * @File:     App.tsx',
  ' * @Author:   张三',
  ' * @Date:     2026-03-28',
  ' * @Email:    zhangsan@example.com',
  ' * @GitHub:   github.com/zhangsan',
  ' * @Blog:     zhangsan.dev',
  ' * @Desc:     基于 React + TypeScript 的个人作品集',
  ' * @Tech:     React · TypeScript · Vite · CSS3',
  ' * @LastEdit: 2026-03-28 15:24 UTC',
  ' */',
]

const REACT_CODE_LINES = [
  'import React, { useState } from "react";',
  'import ReactDOM from "react-dom/client";',
  '',
  "function HelloWorld() {",
  '  const [count, setCount] = useState(0);',
  '',
  '  function handleClick() {',
  '    setCount(count + 1);',
  '  }',
  '',
  '  return (',
  '    <div className="card">',
  '      <h2>Hello, World! 🌍</h2>',
  '      <p>Button clicked {count} times</p>',
  '      <button onClick={handleClick}>',
  '        Click me',
  '      </button>',
  '    </div>',
  '  );',
  '}',
  '',
  "function App() {",
  '  return (',
  '    <main>',
  '      <h1>Welcome to My Portfolio</h1>',
  '      <HelloWorld />',
  '    </main>',
  '  );',
  '}',
  '',
  "const root = ReactDOM.createRoot(",
  '  document.getElementById("root")',
  ');',
  '',
  'root.render(<App />);',
]

/* ── Token type & tokenizer (module-level) ── */
type Token = { text: string; cls: string }

const TOKEN_PATTERNS: [RegExp, string][] = [
  [/^(\/\/.*)/, 'cmt'],
  [/^('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"|`(?:[^`\\]|\\.)*`)/, 'str'],
  [/^(import\s)/, 'kw'],
  [/^(export\s|default\s|from\s)/, 'kw'],
  [/^(function\s|const\s|let\s|var\s|return\s|if\s|else\s)/, 'kw'],
  [/^(async\s|await\s|try\s|catch\s|throw\s)/, 'kw'],
  [/^(new\s|class\s|extends\s|this\s|true\s|false\s|null\s|undefined)/, 'kw2'],
  [/^([A-Z][a-zA-Z0-9]*)/, 'cls'],
  [/^(useState|useEffect|useCallback|useRef|useMemo|useReducer)/, 'hook'],
  [/^([a-z_$][a-zA-Z0-9_$]*)\s*(?=\()/, 'fn'],
  [/^([a-z_$][a-zA-Z0-9_$]*)\s*(?=\s*[=()\[\]:;,}])/, 'var'],
  [/^({|})/, 'brace'],
  [/^(\(|\)|\[|\]|;|,)/, 'punc'],
  [/^(\s+\S+)/, 'tr'],
  [/^(.)/, 'tr'],
]

function tokenizeLine(line: string): Token[] {
  if (line.startsWith(' * @')) return [{ text: line, cls: 'hdr' }]
  if (line.startsWith(' */') || line === '/**') return [{ text: line, cls: 'blk' }]
  if (line === '') return [{ text: '', cls: 'tr' }]
  const tokens: Token[] = []
  let remaining = line
  while (remaining.length > 0) {
    let matched = false
    for (const [rex, cls] of TOKEN_PATTERNS) {
      const m = remaining.match(rex)
      if (m) {
        tokens.push({ text: m[1], cls })
        remaining = remaining.slice(m[1].length)
        matched = true
        break
      }
    }
    if (!matched) {
      tokens.push({ text: remaining[0], cls: 'tr' })
      remaining = remaining.slice(1)
    }
  }
  return tokens
}

/* ── Glitch Name ── */
function GlitchName() {
  const [phase, setPhase] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setPhase(p => p + 1), 4000)
    return () => clearInterval(id)
  }, [])
  const active = phase % 4 === 0
  return (
    <h1 className="profile-name" data-text="张三">
      <span className={`glitch-layer layer-a ${active ? 'active' : ''}`}>张三</span>
      <span className={`glitch-layer layer-b ${active ? 'active' : ''}`}>张三</span>
      <span className="glitch-base">张三</span>
    </h1>
  )
}

/* ── Typewriter ── */
function TypewriterText({ text, delay = 0 }: { text: string; delay?: number }) {
  const [displayed, setDisplayed] = useState('')
  const [started, setStarted] = useState(false)
  const ref = useRef<HTMLParagraphElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setStarted(true)
    }, { threshold: 0.5 })
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  useEffect(() => {
    if (!started) return
    const timer = setTimeout(() => {
      let i = 0
      const id = setInterval(() => {
        i++
        setDisplayed(text.slice(0, i))
        if (i >= text.length) clearInterval(id)
      }, 60)
      return () => clearInterval(id)
    }, delay)
    return () => clearTimeout(timer)
  }, [started, text, delay])

  return (
    <p ref={ref} className="profile-title">
      {displayed}<span className="typewriter-cursor" />
    </p>
  )
}

/* ── Scramble ── */
const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%&*≤≥÷'

function ScrambleWord({ text }: { text: string }) {
  const [display, setDisplay] = useState<string[]>(Array(text.length).fill(''))
  const [hovered, setHovered] = useState(false)
  const [done, setDone] = useState(false)

  useEffect(() => {
    if (!hovered) {
      setDisplay(Array(text.length).fill(''))
      setDone(false)
      return
    }
    let i = 0
    const final = text.split('')
    const id = setInterval(() => {
      i++
      setDisplay(prev => prev.map((_, j) => {
        if (j < Math.floor((i / text.length) * text.length)) return final[j]
        return SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)]
      }))
      if (i >= text.length * 4) {
        setDisplay(final)
        setDone(true)
        clearInterval(id)
      }
    }, 25)
    return () => clearInterval(id)
  }, [hovered, text])

  return (
    <span
      className={`scramble-wrap ${hovered ? 'hovered' : ''} ${done ? 'done' : ''}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {display.join('')}
    </span>
  )
}

/* ── Magnetic Button ── */
function MagneticBtn({ href, primary, children }: { href: string; primary: boolean; children: React.ReactNode }) {
  const ref = useRef<HTMLAnchorElement>(null)
  const [tx, setTx] = useState(0)
  const [ty, setTy] = useState(0)
  const [pressed, setPressed] = useState(false)

  const onMouseMove = useCallback((e: React.MouseEvent) => {
    const rect = ref.current!.getBoundingClientRect()
    setTx((e.clientX - rect.left - rect.width / 2) * 0.25)
    setTy((e.clientY - rect.top - rect.height / 2) * 0.25)
  }, [])

  const onMouseLeave = useCallback(() => {
    setTx(0); setTy(0); setPressed(false)
  }, [])

  return (
    <a
      ref={ref}
      href={href}
      className={`magnetic-btn ${primary ? 'btn-primary-cta' : 'btn-ghost-cta'} ${pressed ? 'pressed' : ''}`}
      onMouseMove={onMouseMove}
      onMouseEnter={() => setPressed(false)}
      onMouseLeave={onMouseLeave}
      onMouseDown={() => setPressed(true)}
      onMouseUp={() => setPressed(false)}
      style={{ transform: `translate(${tx}px,${ty}px) scale(${pressed ? 0.95 : 1})` }}
    >
      {children}
    </a>
  )
}

/* ── Social ripple link ── */
function SocialLink({ href, icon, label }: { href: string; icon: React.ReactNode; label: string }) {
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number }[]>([])

  const onClick = (e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const id = Date.now()
    setRipples(prev => [...prev, { id, x: e.clientX - rect.left, y: e.clientY - rect.top }])
    setTimeout(() => setRipples(prev => prev.filter(r => r.id !== id)), 650)
  }

  return (
    <a className="social-link" href={href} onClick={onClick} target="_blank" rel="noreferrer">
      {icon}<span>{label}</span>
      {ripples.map(r => <span key={r.id} className="ripple" style={{ left: r.x, top: r.y }} />)}
    </a>
  )
}

/* ── Code renderer (module-level) ── */
function CodeLineContent({ line, cursorVisible, isLast }: {
  line: string; cursorVisible: boolean; isLast: boolean
}) {
  const tokens = tokenizeLine(line)
  return (
    <>
      {tokens.map((t, i) => <span key={i} className={`tok-${t.cls}`}>{t.text}</span>)}
      {isLast && <span className={`cursor ${cursorVisible ? 'show' : ''}`}>|</span>}
    </>
  )
}

/* ── App ── */
export default function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark')
  const [cursorVisible, setCursorVisible] = useState(true)
  const [editingLine, setEditingLine] = useState<number | null>(null)
  const [cardOff, setCardOff] = useState({ x: 0, y: 0 })

  useEffect(() => {
    const t = setInterval(() => setCursorVisible(v => !v), 530)
    return () => clearInterval(t)
  }, [])

  const toggleTheme = () => setTheme(t => t === 'dark' ? 'light' : 'dark')

  const onProfileMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    setCardOff({
      x: ((e.clientX - rect.left - rect.width / 2) / (rect.width / 2)) * 8,
      y: ((e.clientY - rect.top - rect.height / 2) / (rect.height / 2)) * 6,
    })
  }, [])

  const onProfileLeave = useCallback(() => setCardOff({ x: 0, y: 0 }), [])

  return (
    <div className={`root ${theme}`}>

      {/* LEFT: IDE */}
      <div className="ide-side">
        <div className="title-bar">
          <div className="tb-dots">
            <span className="dot red" /><span className="dot yellow" /><span className="dot green" />
          </div>
          <div className="tb-title">App.tsx — portfolio</div>
          <span className="tb-badge">React</span>
        </div>

        <div className="editor-scroll">
          <div className="code-editor">
            {FILE_HEADER.map((line, i) => (
              <div key={i} className="cd-line">
                <span className="cd-num">{i + 1}</span>
                <span className="cd-content"><span className="tok-blk">{line}</span></span>
              </div>
            ))}
            <div className="cd-line">
              <span className="cd-num">{FILE_HEADER.length + 1}</span>
              <span className="cd-content" />
            </div>
            {REACT_CODE_LINES.map((line, i) => {
              const lineNum = FILE_HEADER.length + 2 + i
              return (
                <div key={i} className="cd-line">
                  <span className="cd-num">{lineNum}</span>
                  <span className="cd-content" style={{ position: 'relative' }}>
                    {editingLine === i ? (
                      <input
                        className="inline-edit"
                        defaultValue={line}
                        autoFocus
                        onBlur={() => setEditingLine(null)}
                        onKeyDown={(e) => { if (e.key === 'Escape' || e.key === 'Enter') setEditingLine(null) }}
                      />
                    ) : (
                      <>
                        <CodeLineContent line={line} cursorVisible={cursorVisible} isLast={i === REACT_CODE_LINES.length - 1} />
                        <span className="line-overlay" onDoubleClick={() => setEditingLine(i)} />
                      </>
                    )}
                  </span>
                </div>
              )
            })}
          </div>
        </div>

        <div className="status-bar">
          <span className="sb-item">main</span>
          <span className="sb-sep">·</span>
          <span className="sb-item">React 18</span>
          <span className="sb-sep">·</span>
          <span className="sb-item">TypeScript</span>
          <span className="sb-right">Ln {FILE_HEADER.length + 2} / {REACT_CODE_LINES.length + FILE_HEADER.length + 2}</span>
        </div>
      </div>

      {/* DIVIDER */}
      <div className="divider" />

      {/* RIGHT: Profile */}
      <div className="profile-side">
        <ParticleCanvas theme={theme} />

        {/* Theme toggle */}
        <div className="theme-toggle" onClick={toggleTheme}>
          <div className={`tt-track ${theme}`}>
            <div className="tt-icon sun">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <circle cx="12" cy="12" r="5"/>
                <line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/>
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
                <line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/>
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
              </svg>
            </div>
            <div className="tt-icon moon">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
              </svg>
            </div>
            <div className={`tt-thumb ${theme}`} />
          </div>
        </div>

        {/* Floating symbols */}
        <div className="float-syms">
          {['//', '=>', '!=', '===', '&&', '??'].map((s, i) => (
            <span key={i} className="float-sym" style={{
              top: `${15 + i * 14}%`,
              right: `${4 + (i % 3) * 3}%`,
              animationDelay: `${i * 0.5}s`,
            }}>{s}</span>
          ))}
        </div>

        {/* Profile content — mouse parallax */}
        <div
          className="profile-content"
          onMouseMove={onProfileMove}
          onMouseLeave={onProfileLeave}
          style={{
            transform: `translate(${cardOff.x}px,${cardOff.y}px)`,
            transition: cardOff.x !== 0 || cardOff.y !== 0 ? 'transform 0.08s linear' : 'transform 0.5s ease',
          }}
        >
          <GlitchName />
          <TypewriterText text="前端工程师 · React" delay={600} />

          <div className="profile-bio">
            <div className="bio-line"><ScrambleWord text="专注于构建高性能、响应式的现代化前端应用。" /></div>
            <div className="bio-line"><ScrambleWord text="开源爱好者，追求极致的用户体验，精通 React 技术栈与 TypeScript。" /></div>
          </div>

          <div className="profile-cta">
            <MagneticBtn href="#projects" primary>
              <span>查看项目</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/>
              </svg>
            </MagneticBtn>
            <MagneticBtn href="#contact" primary={false}>联系我</MagneticBtn>
          </div>

          <div className="social-links">
            <SocialLink
              href="https://github.com"
              label="GitHub"
              icon={<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>}
            />
            <SocialLink
              href="mailto:zhangsan@example.com"
              label="Email"
              icon={<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>}
            />
            <SocialLink
              href="#"
              label="Blog"
              icon={<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>}
            />
          </div>
        </div>
      </div>

    </div>
  )
}
