import { useEffect, useMemo, useState } from 'react'
import './App.css'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'
const TOKEN_KEY = 'note_taker_token'
const USER_KEY = 'note_taker_user'
const categories = ['All', 'Work', 'Study', 'Personal', 'Ideas']

function Icon({ name, size = 18 }) {
  const props = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }
  const icons = {
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>,
    plus: <><path d="M12 5v14" /><path d="M5 12h14" /></>,
    grid: <><rect x="4" y="4" width="6" height="6" rx="1" /><rect x="14" y="4" width="6" height="6" rx="1" /><rect x="4" y="14" width="6" height="6" rx="1" /><rect x="14" y="14" width="6" height="6" rx="1" /></>,
    edit: <><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" /></>,
    trash: <><path d="M3 6h18" /><path d="M8 6V4h8v2" /><path d="m19 6-1 14H6L5 6" /><path d="M10 11v5M14 11v5" /></>,
    sparkle: <><path d="m12 3-1.5 4.5L6 9l4.5 1.5L12 15l1.5-4.5L18 9l-4.5-1.5Z" /><path d="m19 14-.8 2.2L16 17l2.2.8L19 20l.8-2.2L22 17l-2.2-.8Z" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    x: <><path d="M6 6l12 12" /><path d="M18 6 6 18" /></>,
    logout: <><path d="M10 17l5-5-5-5" /><path d="M15 12H3" /><path d="M21 19V5a2 2 0 0 0-2-2h-6" /></>,
    user: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
  }
  return <svg {...props}>{icons[name]}</svg>
}

function formatDate(date) {
  if (!date) return 'Just now'
  const value = new Date(date)
  if (Number.isNaN(value.getTime())) return 'Just now'
  return value.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
}

async function readJson(response) {
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.message || 'Request failed')
  return data
}

function AuthScreen({ mode, setMode, onAuthenticated }) {
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async (event) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const endpoint = mode === 'login' ? 'login' : 'register'
      const response = await fetch(`${API_URL}/api/auth/${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await readJson(response)
      localStorage.setItem(TOKEN_KEY, data.token)
      localStorage.setItem(USER_KEY, JSON.stringify(data.user))
      onAuthenticated(data.user, data.token)
    } catch (err) {
      setError(err.message || 'Authentication failed')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-brand"><div className="brand-mark">N</div><div><div className="brand-title">NOTE TAKER</div><div className="brand-subtitle">Secure personal notes</div></div></div>
        <div className="auth-heading">
          <p className="eyebrow">Welcome back</p>
          <h1>{mode === 'login' ? 'Log in to your notes' : 'Create your account'}</h1>
          <p>{mode === 'login' ? 'Continue to your private workspace.' : 'Save and organise your notes securely.'}</p>
        </div>
        {error && <div className="auth-error">{error}</div>}
        <form className="auth-form" onSubmit={submit}>
          {mode === 'register' && <label>Full name<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your name" /></label>}
          <label>Email<input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" /></label>
          <label>Password<input required minLength={6} type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="At least 6 characters" /></label>
          <button className="primary-button auth-submit" disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Log in' : 'Register'}</button>
        </form>
        <div className="auth-switch">
          <span>{mode === 'login' ? "Don't have an account?" : 'Already have an account?'}</span>
          <button onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError('') }}>
            {mode === 'login' ? 'Register' : 'Log in'}
          </button>
        </div>
      </div>
    </div>
  )
}

function App() {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || '')
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem(USER_KEY) || 'null') } catch { return null }
  })
  const [authChecking, setAuthChecking] = useState(true)
  const [authMode, setAuthMode] = useState('login')
  const [notes, setNotes] = useState([])
  const [search, setSearch] = useState('')
  const [activeCategory, setActiveCategory] = useState('All')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingNote, setEditingNote] = useState(null)
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState('')
  const [form, setForm] = useState({ title: '', description: '', category: 'Work' })
  const [summaries, setSummaries] = useState({})
  const [summarizingId, setSummarizingId] = useState(null)

  const authFetch = async (url, options = {}) => {
    const headers = { ...(options.headers || {}) }
    if (token) headers.Authorization = `Bearer ${token}`
    return fetch(url, { ...options, headers })
  }

  const clearSession = () => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
    setToken('')
    setUser(null)
    setNotes([])
    setSummaries({})
    setStatus('')
  }

  const loadNotes = async () => {
    if (!token) return
    setLoading(true)
    try {
      const response = await authFetch(`${API_URL}/task`)
      const data = await readJson(response)
      setNotes(data.tasks || [])
      setStatus('')
    } catch (error) {
      if (error.message.toLowerCase().includes('token') || error.message.toLowerCase().includes('authentication')) clearSession()
      else setStatus(error.message || 'Could not load notes.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const checkAuth = async () => {
      if (!token) { setAuthChecking(false); return }
      try {
        const response = await authFetch(`${API_URL}/api/auth/me`)
        const data = await readJson(response)
        setUser(data.user)
        localStorage.setItem(USER_KEY, JSON.stringify(data.user))
      } catch {
        clearSession()
      } finally {
        setAuthChecking(false)
      }
    }
    checkAuth()
  }, [])

  useEffect(() => {
    if (token && user) loadNotes()
  }, [token, user])

  const filteredNotes = useMemo(() => {
    const query = search.trim().toLowerCase()
    return notes.filter((note) => {
      const matchesCategory = activeCategory === 'All' || note.category === activeCategory
      const matchesSearch = !query || `${note.title} ${note.description} ${note.category}`.toLowerCase().includes(query)
      return matchesCategory && matchesSearch
    })
  }, [notes, search, activeCategory])

  const completedCount = notes.filter((note) => note.completed).length
  const initials = user?.name?.slice(0, 1).toUpperCase() || 'U'

  const openCreate = () => {
    setEditingNote(null)
    setForm({ title: '', description: '', category: 'Work' })
    setIsModalOpen(true)
  }

  const openEdit = (note) => {
    setEditingNote(note)
    setForm({ title: note.title, description: note.description || '', category: note.category || 'Work' })
    setIsModalOpen(true)
  }

  const saveNote = async (event) => {
    event.preventDefault()
    if (!form.title.trim()) return
    try {
      const isEdit = Boolean(editingNote)
      const response = await authFetch(isEdit ? `${API_URL}/task/${editingNote._id}` : `${API_URL}/task`, {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      await readJson(response)
      await loadNotes()
      setIsModalOpen(false)
    } catch (error) {
      setStatus(error.message || 'Could not save the note.')
    }
  }

  const deleteNote = async (note) => {
    if (!window.confirm(`Delete “${note.title}”?`)) return
    try {
      const response = await authFetch(`${API_URL}/task/${note._id}`, { method: 'DELETE' })
      await readJson(response)
      await loadNotes()
    } catch (error) {
      setStatus(error.message || 'Could not delete the note.')
    }
  }

  const toggleNote = async (note) => {
    try {
      const response = await authFetch(`${API_URL}/task/${note._id}/toggle`, { method: 'PATCH' })
      const data = await readJson(response)
      setNotes((current) => current.map((item) => item._id === note._id ? data.task : item))
    } catch (error) {
      setStatus(error.message || 'Could not update the note.')
    }
  }

  const summarizeNote = async (note) => {
    setSummarizingId(note._id)
    try {
      const response = await authFetch(`${API_URL}/api/ai/summarize`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: `${note.title}\n\n${note.description || ''}` }),
      })
      const data = await readJson(response)
      setSummaries((current) => ({ ...current, [note._id]: data.summary }))
    } catch (error) {
      setSummaries((current) => ({ ...current, [note._id]: `AI error: ${error.message}` }))
    } finally {
      setSummarizingId(null)
    }
  }

  if (authChecking) {
    return <div className="auth-page"><div className="loading-card"><div className="loader" /><p>Checking your session…</p></div></div>
  }

  if (!token || !user) {
    return <AuthScreen mode={authMode} setMode={setAuthMode} onAuthenticated={(newUser, newToken) => { setUser(newUser); setToken(newToken) }} />
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><div className="brand-mark">N</div><div><div className="brand-title">NOTE TAKER</div><div className="brand-subtitle">Private workspace</div></div></div>
        <button className="new-note-button" onClick={openCreate}><Icon name="plus" size={18} /> New note</button>
        <nav className="sidebar-nav" aria-label="Categories">
          <div className="nav-heading">Workspace</div>
          <button className={`nav-item ${activeCategory === 'All' ? 'active' : ''}`} onClick={() => setActiveCategory('All')}><Icon name="grid" /><span>All notes</span><span className="count-badge">{notes.length}</span></button>
          <div className="nav-heading category-heading">Categories</div>
          {categories.slice(1).map((category) => <button key={category} className={`nav-item ${activeCategory === category ? 'active' : ''}`} onClick={() => setActiveCategory(category)}><span className={`category-dot dot-${category.toLowerCase()}`} /><span>{category}</span><span className="count-badge">{notes.filter((note) => note.category === category).length}</span></button>)}
        </nav>
        <div className="sidebar-footer">
          <div className="profile-card"><div className="avatar">{initials}</div><div className="profile-copy"><strong>{user.name}</strong><span>{user.email}</span></div></div>
          <button className="logout-button" onClick={clearSession}><Icon name="logout" size={16} /> Log out</button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div><p className="eyebrow">Your workspace</p><h1>My notes</h1></div>
          <div className="topbar-actions"><label className="search-box"><Icon name="search" size={18} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search notes..." /></label><button className="logout-top-button" onClick={clearSession}><Icon name="logout" size={16} /> Log out</button><button className="primary-button" onClick={openCreate}><Icon name="plus" size={18} /> New note</button></div>
        </header>

        {status && <div className="status-banner">{status}</div>}
        <section className="stats-row"><div className="stat-card"><span>Total notes</span><strong>{notes.length}</strong></div><div className="stat-card"><span>Completed</span><strong>{completedCount}</strong></div><div className="stat-card"><span>Categories</span><strong>{new Set(notes.map((note) => note.category)).size}</strong></div></section>

        <section className="content-section">
          <div className="section-header"><div><h2>{activeCategory === 'All' ? 'Recent notes' : `${activeCategory} notes`}</h2><p>{filteredNotes.length} {filteredNotes.length === 1 ? 'note' : 'notes'} found</p></div><button className="refresh-button" onClick={loadNotes}>Refresh</button></div>
          {loading ? <div className="empty-state"><div className="loader" /><p>Loading notes…</p></div> : filteredNotes.length === 0 ? <div className="empty-state"><div className="empty-icon"><Icon name="edit" size={22} /></div><h3>No notes found</h3><p>Create your first note to get started.</p><button className="secondary-button" onClick={openCreate}>Create a note</button></div> : <div className="notes-grid">
            {filteredNotes.map((note) => <article className={`note-card ${note.completed ? 'completed' : ''}`} key={note._id}>
              <div className="note-card-top"><span className={`category-pill ${String(note.category || 'General').toLowerCase()}`}>{note.category || 'General'}</span><div className="note-actions"><button title="Edit" onClick={() => openEdit(note)}><Icon name="edit" size={16} /></button><button title="Delete" onClick={() => deleteNote(note)}><Icon name="trash" size={16} /></button></div></div>
              <h3>{note.title}</h3><p className="note-description">{note.description || 'No description yet.'}</p>
              <div className="note-footer"><span>{formatDate(note.createdAt)}</span><button className={`complete-button ${note.completed ? 'done' : ''}`} onClick={() => toggleNote(note)} title="Mark complete"><span className="complete-circle"><Icon name="check" size={13} /></span>{note.completed ? 'Done' : 'Open'}</button></div>
              <button className="summarize-button" onClick={() => summarizeNote(note)} disabled={summarizingId === note._id}><Icon name="sparkle" size={16} />{summarizingId === note._id ? 'Summarising with Groq…' : 'Summarise with Groq'}</button>
              {summaries[note._id] && <div className="summary-box"><div className="summary-label"><Icon name="sparkle" size={14} /> AI summary</div><p>{summaries[note._id]}</p></div>}
            </article>)}
          </div>}
        </section>
      </main>

      {isModalOpen && <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setIsModalOpen(false)}><div className="modal"><div className="modal-header"><div><p className="eyebrow">{editingNote ? 'Edit note' : 'Create note'}</p><h2>{editingNote ? 'Update your note' : 'Add a new note'}</h2></div><button className="icon-button" onClick={() => setIsModalOpen(false)}><Icon name="x" size={18} /></button></div><form onSubmit={saveNote}><label>Title<input autoFocus value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="e.g. Project ideas" /></label><label>Description<textarea rows="6" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="Write your note here..." /></label><label>Category<select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>{categories.slice(1).map((category) => <option key={category}>{category}</option>)}</select></label><div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setIsModalOpen(false)}>Cancel</button><button type="submit" className="primary-button">{editingNote ? 'Save changes' : 'Create note'}</button></div></form></div></div>}
    </div>
  )
}

export default App
