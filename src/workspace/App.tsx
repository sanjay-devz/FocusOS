import { useEffect, useMemo, useState, type FormEvent } from 'react'
import {
  ArrowDownRight, ArrowRight, ArrowUpRight, Bell, CalendarDays, Check, CheckCheck,
  ChevronDown, Circle, Clock3, Command, Compass, Download, Ellipsis, Flame,
  Goal, House, Menu, MoreHorizontal, Plus, Search, Settings2, Sparkles,
  Target, TrendingUp, X,
} from 'lucide-react'

type Page = 'Home' | 'Calendar' | 'Roadmap' | 'Progress' | 'Profile'
type Task = { id: string; title: string; time: string; minutes: number; done: boolean; tag: string }
type GoalCard = { title: string; area: string; progress: number; next: string; color: string }

const pages: { name: Page; icon: typeof House }[] = [
  { name: 'Home', icon: House }, { name: 'Calendar', icon: CalendarDays },
  { name: 'Roadmap', icon: Compass }, { name: 'Progress', icon: TrendingUp }, { name: 'Profile', icon: Settings2 },
]
const initialTasks: Task[] = [
  { id: 't1', title: 'Outline the first chapter', time: '9:00 AM', minutes: 45, done: false, tag: 'Writing' },
  { id: 't2', title: 'Review product research notes', time: '10:15 AM', minutes: 30, done: false, tag: 'Learning' },
  { id: 't3', title: 'Take a proper lunch break', time: '12:30 PM', minutes: 45, done: false, tag: 'Reset' },
]
const initialGoals: GoalCard[] = [
  { title: 'Write a book I believe in', area: 'CREATIVE WORK', progress: 38, next: 'Finish chapter one', color: 'lavender' },
  { title: 'Build a kinder relationship with money', area: 'PERSONAL GROWTH', progress: 62, next: 'Review monthly budget', color: 'peach' },
  { title: 'Feel strong and well-rested', area: 'HEALTH', progress: 24, next: 'Keep a steady sleep rhythm', color: 'mint' },
]

function readTasks(): Task[] {
  try {
    const value = localStorage.getItem('focusos.tasks.v1')
    return value ? JSON.parse(value) as Task[] : initialTasks
  } catch { return initialTasks }
}

function useInstallPrompt() {
  const [installEvent, setInstallEvent] = useState<Event | null>(null)
  const [installed, setInstalled] = useState(false)
  useEffect(() => {
    const prompt = (event: Event) => { event.preventDefault(); setInstallEvent(event) }
    const installedEvent = () => { setInstalled(true); setInstallEvent(null) }
    window.addEventListener('beforeinstallprompt', prompt)
    window.addEventListener('appinstalled', installedEvent)
    return () => {
      window.removeEventListener('beforeinstallprompt', prompt)
      window.removeEventListener('appinstalled', installedEvent)
    }
  }, [])
  return { installEvent, installed, setInstallEvent }
}

export default function App() {
  const [page, setPage] = useState<Page>('Home')
  const [tasks, setTasks] = useState<Task[]>(readTasks)
  const [showAdd, setShowAdd] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [installDismissed, setInstallDismissed] = useState(false)
  const { installEvent, installed, setInstallEvent } = useInstallPrompt()
  const completed = tasks.filter(task => task.done).length
  const greeting = useMemo(() => {
    const hour = new Date().getHours()
    return hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
  }, [])

  useEffect(() => { localStorage.setItem('focusos.tasks.v1', JSON.stringify(tasks)) }, [tasks])
  useEffect(() => {
    const closeMenu = () => setMenuOpen(false)
    window.addEventListener('resize', closeMenu)
    return () => window.removeEventListener('resize', closeMenu)
  }, [])

  const toggleTask = (id: string) => setTasks(current => current.map(task => task.id === id ? { ...task, done: !task.done } : task))
  const addTask = (title: string, minutes: number) => {
    setTasks(current => [...current, { id: crypto.randomUUID(), title, time: 'Open', minutes, done: false, tag: 'Focus' }])
    setShowAdd(false)
  }
  const install = async () => {
    if (!installEvent) return
    const event = installEvent as Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> }
    await event.prompt()
    const result = await event.userChoice
    if (result.outcome === 'accepted') setInstallEvent(null)
  }

  return (
    <div className="app-shell">
      <div className="sky-backdrop" aria-hidden="true"><div className="sky-cloud cloud-a" /><div className="sky-cloud cloud-b" /><div className="sky-cloud cloud-c" /><span className="sky-star star-a">✦</span><span className="sky-star star-b">✦</span></div>
      <aside className={`sidebar ${menuOpen ? 'sidebar-open' : ''}`}>
        <div className="brand"><div className="brand-mark"><span className="material-symbols-outlined">rocket_launch</span></div><span className="brand-words">FOCUS OS<small>PLAYFUL DECK</small></span></div>
        <div className="workspace-select"><div className="avatar avatar-main">S</div><div><strong>Personal space</strong><span>Private workspace</span></div><ChevronDown size={15} /></div>
        <div className="side-label">WORKSPACE</div>
        <nav className="side-nav" aria-label="Main navigation">
          {pages.map(({ name, icon: Icon }) => <button key={name} className={`nav-item ${page === name ? 'active' : ''}`} onClick={() => { setPage(name); setMenuOpen(false) }}><Icon size={18} strokeWidth={1.8} /><span>{name}</span>{name === 'Home' && <span className="nav-dot" />}</button>)}
        </nav>
        <div className="power-tools"><span className="side-label">POWER TOOLS</span><button onClick={() => setPage('Roadmap')}><span className="material-symbols-outlined">upload_file</span>Obsidian import</button><button onClick={() => setPage('Home')}><span className="material-symbols-outlined">forum</span>AI assistant</button></div>
        <div className="sidebar-bottom">
          <div className="streak-card"><div className="streak-top"><span className="streak-icon"><Flame size={16} /></span><span>YOUR RHYTHM</span><Ellipsis size={17} /></div><div className="streak-number">3 <small>days in a row</small></div><div className="week-dots"><i className="filled">M</i><i className="filled">T</i><i className="filled">W</i><i>T</i><i>F</i><i>S</i><i>S</i></div></div>
          <button className="nav-item help-link" onClick={() => setPage('Profile')}><Settings2 size={18} /><span>Settings</span></button>
          <div className="user-row"><div className="avatar avatar-user">S</div><div className="user-copy"><strong>Sam</strong><span><span className="material-symbols-outlined lock-icon">lock</span> Private OS</span></div><MoreHorizontal size={18} /></div>
        </div>
      </aside>
      {menuOpen && <button className="mobile-scrim" onClick={() => setMenuOpen(false)} aria-label="Close menu" />}

      <main className="main-column">
        <header className="topbar">
          <button className="icon-button menu-button" onClick={() => setMenuOpen(true)} aria-label="Open menu"><Menu size={20} /></button>
          <div className="topbar-greeting"><strong>{greeting}, Sam!</strong><span>{new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'short', day: 'numeric' }).format(new Date())} · {page === 'Home' ? 'Your daily command center' : page}</span></div>
          <div className="top-actions">
            <span className="xp-pill">+120 XP TODAY</span>
            <div className="plan-mode"><button className="selected">Approval</button><button>Auto</button></div>
            <button className={`icon-button ${searchOpen ? 'icon-selected' : ''}`} aria-label="Search" onClick={() => setSearchOpen(!searchOpen)}><Search size={18} /></button>
            <button className="icon-button notification-button" aria-label="Notifications"><Bell size={18} /><i /></button>
            <div className="top-avatar">S</div>
          </div>
        </header>
        {searchOpen && <div className="search-popover"><Search size={18} /><input autoFocus placeholder="Search tasks, goals, and notes…" /><kbd>ESC</kbd><button onClick={() => setSearchOpen(false)} aria-label="Close search"><X size={16} /></button></div>}

        {page === 'Home' && <HomePage greeting={greeting} tasks={tasks} completed={completed} toggleTask={toggleTask} onAdd={() => setShowAdd(true)} onNavigate={setPage} />}
        {page === 'Roadmap' && <RoadmapPage onAdd={() => setShowAdd(true)} />}
        {page === 'Calendar' && <CalendarPage tasks={tasks} />}
        {page === 'Progress' && <ProgressPage tasks={tasks} />}
        {page === 'Profile' && <ProfilePage installAvailable={!!installEvent} installed={installed} onInstall={install} />}

        <footer className="page-footer"><span>Small steps, meaningful days.</span><span><span className="sync-dot" /> Saved on this device</span></footer>
      </main>

      {installEvent && !installed && !installDismissed && <div className="install-banner"><div className="install-icon"><Download size={18} /></div><div><strong>Add FocusOS to your home screen</strong><span>Install the app for a full-screen, app-like experience.</span></div><button className="button-primary install-action" onClick={install}>Install</button><button className="icon-button install-close" onClick={() => setInstallDismissed(true)} aria-label="Dismiss"><X size={16} /></button></div>}
      {!installEvent && !installed && !installDismissed && <div className="install-hint" onClick={() => setPage('Profile')}><Download size={14} /><span>Install on your phone</span><ArrowRight size={14} /></div>}
      <MobileNav page={page} setPage={setPage} />
      {showAdd && <AddTaskDialog onClose={() => setShowAdd(false)} onAdd={addTask} />}
    </div>
  )
}

function HomePage({ greeting, tasks, completed, toggleTask, onAdd, onNavigate }: {
  greeting: string; tasks: Task[]; completed: number; toggleTask: (id: string) => void; onAdd: () => void; onNavigate: (page: Page) => void
}) {
  const [planReady, setPlanReady] = useState(false)
  const date = new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date())
  return <div className="page-content home-content">
    <div className="welcome-row"><div><div className="eyebrow date-eyebrow">{date.toUpperCase()} <span className="date-separator">·</span> YOUR SPACE</div><h1>{greeting}, Sam<span className="hello-period">.</span></h1><p className="page-subtitle">Let’s make a little progress on what matters.</p></div><button className="button-primary add-task-top" onClick={onAdd}><Plus size={17} /> Add a task</button></div>

    <section className="hero-card">
      <div className="hero-scene"><div className="scene-cloud scene-cloud-a" /><div className="scene-cloud scene-cloud-b" /><div className="scene-sun" /><div className="scene-hill hill-back" /><div className="scene-hill hill-front" /><span className="scene-rocket">🚀</span><span className="hero-pill next-quest">NEXT QUEST</span><span className="hero-pill hero-time">09:00 – 09:45</span><span className="mascot-badge">🦊 Fox Buddy: Ready!</span><span className="scene-caption">SMALL STEPS<br />BIG ADVENTURES</span></div>
      <div className="hero-copy"><div className="hero-title-row"><div><div className="eyebrow hero-eyebrow"><Sparkles size={14} /> YOUR DAY, WITH INTENTION</div><h2>{planReady ? 'Your day is taking shape.' : 'Make room for what matters.'}</h2><p>{planReady ? 'A light plan is ready. Adjust it as your day unfolds.' : 'Pick one small quest. Your roadmap can wait while you find your focus.'}</p></div><div className="focus-timer"><span>FOCUS TIMER</span><strong>45:00</strong></div></div><div className="hero-actions"><button className="hero-button" onClick={() => setPlanReady(true)}><span className="material-symbols-outlined">play_arrow</span>{planReady ? 'Start your plan!' : 'Start 45m focus!'}</button><button className="mark-done-button" onClick={() => tasks[0] && toggleTask(tasks[0].id)}><CheckCheck size={16} /> Mark done</button><span className="tap-hint">Tap a block below to focus</span></div></div>
    </section>

    <div className="section-heading task-section-heading"><div><div className="section-title-line"><h2>Today’s focus</h2><span className="today-count">{completed} of {tasks.length}</span></div><p>A few things, with space to breathe.</p></div><button className="text-button" onClick={() => onNavigate('Calendar')}>Open calendar <ArrowRight size={15} /></button></div>
    <section className="task-panel" aria-label="Today's tasks">
      <div className="task-progress"><div className="progress-track"><span style={{ width: `${tasks.length ? (completed / tasks.length) * 100 : 0}%` }} /></div><span>{tasks.length ? Math.round(completed / tasks.length * 100) : 0}%</span></div>
      {tasks.length ? tasks.map((task, index) => <TaskRow key={task.id} task={task} index={index} onToggle={() => toggleTask(task.id)} />) : <div className="empty-task">A clear day. Add something you’d like to move forward.</div>}
      <button className="add-inline" onClick={onAdd}><Plus size={16} /> Add one more task</button>
    </section>

    <div className="lower-grid">
      <section className="focus-card"><div className="card-heading"><div><div className="eyebrow">A MOMENT FOR YOU</div><h3>Leave a little margin.</h3></div><span className="focus-spark"><Sparkles size={16} /></span></div><p>Plans are here to support your day, not fill every minute of it.</p><button className="subtle-button" onClick={() => onNavigate('Profile')}>Set your availability <ArrowRight size={14} /></button></section>
      <section className="roadmap-teaser"><div className="card-heading"><div><div className="eyebrow">KEEP THE BIG PICTURE</div><h3>Your roadmap</h3></div><button className="icon-button small-icon" onClick={() => onNavigate('Roadmap')} aria-label="Open roadmap"><ArrowUpRight size={16} /></button></div><div className="roadmap-teaser-row"><div className="goal-mini-icon"><Goal size={17} /></div><div className="teaser-copy"><strong>Write a book I believe in</strong><span>Chapter one · 38% there</span></div><div className="mini-progress"><span /></div></div><button className="subtle-button" onClick={() => onNavigate('Roadmap')}>Explore your goals <ArrowRight size={14} /></button></section>
    </div>
    <section className="quote-strip"><span className="quote-mark">“</span><p>You don’t have to see the whole staircase. Just take the first step.</p><span className="quote-credit">— MARTIN LUTHER KING JR.</span></section>
  </div>
}

function TaskRow({ task, index, onToggle }: { task: Task; index: number; onToggle: () => void }) {
  return <div className={`task-row ${task.done ? 'task-done' : ''}`} style={{ animationDelay: `${index * 50}ms` }}>
    <button className={`task-check ${task.done ? 'checked' : ''}`} onClick={onToggle} aria-label={task.done ? 'Mark incomplete' : 'Mark complete'}>{task.done && <Check size={14} strokeWidth={2.8} />}</button>
    <div className="task-main"><strong>{task.title}</strong><div className="task-meta"><span className="task-time"><Clock3 size={12} /> {task.time}</span><span className="meta-divider">·</span><span>{task.minutes} min</span></div></div>
    <span className={`task-tag tag-${task.tag.toLowerCase()}`}>{task.tag}</span><button className="icon-button task-more" aria-label="More task options"><MoreHorizontal size={17} /></button>
  </div>
}

function RoadmapPage({ onAdd }: { onAdd: () => void }) {
  return <div className="page-content feature-page"><div className="welcome-row"><div><div className="eyebrow date-eyebrow">YOUR NORTH STAR</div><h1>Your roadmap<span className="hello-period">.</span></h1><p className="page-subtitle">Big things, broken into steps that fit real life.</p></div><button className="button-primary add-task-top" onClick={onAdd}><Plus size={17} /> Add a task</button></div><div className="roadmap-summary"><div><span className="eyebrow">IN MOTION</span><strong>3 goals</strong><span>Across the areas you care about</span></div><div className="summary-separator" /><div><span className="eyebrow">NEXT MILESTONE</span><strong>Chapter one</strong><span>Target · June 30</span></div><div className="summary-art"><Target size={48} strokeWidth={1.1} /></div></div><div className="section-heading"><div><h2>Your goals</h2><p>Progress over perfection.</p></div><button className="text-button"><Plus size={15} /> New goal</button></div><div className="goal-grid">{initialGoals.map(goal => <GoalCardView key={goal.title} goal={goal} />)}</div><div className="import-card"><div className="import-icon"><Command size={19} /></div><div><strong>Already have a roadmap?</strong><p>Bring your notes along when Obsidian import is ready.</p></div><span className="coming-soon">COMING SOON</span></div></div>
}

function GoalCardView({ goal }: { goal: GoalCard }) {
  return <article className="goal-card"><div className={`goal-art ${goal.color}`}><div className="goal-art-orbit" /><Target size={23} strokeWidth={1.6} /></div><div className="goal-card-body"><span className="eyebrow">{goal.area}</span><h3>{goal.title}</h3><div className="goal-progress-meta"><span>Progress</span><strong>{goal.progress}%</strong></div><div className="goal-progress"><span style={{ width: `${goal.progress}%` }} /></div><div className="goal-next"><ArrowDownRight size={14} /><span>Next up: <strong>{goal.next}</strong></span></div></div></article>
}

function CalendarPage({ tasks }: { tasks: Task[] }) {
  const today = new Date()
  const week = Array.from({ length: 7 }, (_, index) => { const d = new Date(today); d.setDate(today.getDate() - ((today.getDay() + 6) % 7) + index); return d })
  return <div className="page-content feature-page"><div className="welcome-row"><div><div className="eyebrow date-eyebrow">MAKE SPACE FOR WHAT MATTERS</div><h1>Your calendar<span className="hello-period">.</span></h1><p className="page-subtitle">A week with room to focus, pause, and live.</p></div><button className="button-secondary"><ChevronDown size={15} /> Week view</button></div><section className="calendar-panel"><div className="calendar-header"><div><span className="eyebrow">THIS WEEK</span><h2>{new Intl.DateTimeFormat(undefined, { month: 'long', year: 'numeric' }).format(today)}</h2></div><div className="calendar-switch"><button aria-label="Previous week">‹</button><button aria-label="Next week">›</button></div></div><div className="week-strip">{week.map((date, i) => <div key={i} className={`week-day ${date.toDateString() === today.toDateString() ? 'week-today' : ''}`}><span>{new Intl.DateTimeFormat(undefined, { weekday: 'short' }).format(date)}</span><strong>{date.getDate()}</strong><i className={i === 1 || i === 4 ? 'has-event' : ''} /></div>)}</div><div className="agenda-label"><span>TODAY</span><span>{new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'short', day: 'numeric' }).format(today)}</span></div>{tasks.map((task, i) => <div className="agenda-row" key={task.id}><span className="agenda-time">{task.time}</span><div className={`agenda-event event-${i % 3}`}><span className="agenda-dot" /><div><strong>{task.title}</strong><span>{task.minutes} minutes · {task.tag}</span></div></div></div>)}<div className="agenda-empty"><Circle size={12} /> Your afternoon is open. Keep the breathing room.</div></section></div>
}

function ProgressPage({ tasks }: { tasks: Task[] }) {
  const finished = tasks.filter(task => task.done).length
  const ratio = tasks.length ? Math.round(finished / tasks.length * 100) : 0
  return <div className="page-content feature-page"><div className="welcome-row"><div><div className="eyebrow date-eyebrow">NOTICE HOW FAR YOU’VE COME</div><h1>Your progress<span className="hello-period">.</span></h1><p className="page-subtitle">A gentle look at what’s moving forward.</p></div><button className="button-secondary"><ChevronDown size={15} /> This week</button></div><div className="metric-grid"><MetricCard label="TASKS COMPLETED" value={`${finished}`} note="So far today" icon={CheckCheck} trend="" /><MetricCard label="FOCUS TIME" value={`${finished * 45}m`} note="A little adds up" icon={Clock3} trend="" /><MetricCard label="DAILY RHYTHM" value={`${ratio}%`} note="Today’s plan" icon={TrendingUp} trend="" /></div><section className="chart-card"><div className="card-heading"><div><div className="eyebrow">YOUR WEEK, AT YOUR PACE</div><h3>Showing up counts.</h3></div><span className="chart-legend"><i /> Tasks completed</span></div><div className="chart-area"><div className="chart-y-labels"><span>8</span><span>6</span><span>4</span><span>2</span><span>0</span></div><div className="chart-bars">{['M','T','W','T','F','S','S'].map((day, i) => <div className="bar-col" key={`${day}${i}`}><div className={`bar ${i < finished ? 'bar-filled' : ''}`} style={{ height: `${[58, 38, 73, 48, 27, 18, 11][i]}%` }}><span>{i < finished ? '✓' : ''}</span></div><small>{day}</small></div>)}</div></div><p className="chart-footnote">Your worth isn’t a completion rate. This is just one way to notice your effort.</p></section><div className="reflection-card"><div className="reflection-icon"><Sparkles size={18} /></div><div><strong>Take a moment to reflect</strong><p>What felt good about the way you spent your time?</p></div><button className="text-button">Write a reflection <ArrowRight size={14} /></button></div></div>
}

function MetricCard({ label, value, note, icon: Icon, trend }: { label: string; value: string; note: string; icon: typeof CheckCheck; trend: string }) {
  return <div className="metric-card"><div className="metric-top"><span className="eyebrow">{label}</span><span className="metric-icon"><Icon size={16} /></span></div><strong className="metric-value">{value}</strong><div className="metric-bottom"><span>{note}</span>{trend && <span className="metric-trend">{trend}</span>}</div></div>
}

function ProfilePage({ installAvailable, installed, onInstall }: { installAvailable: boolean; installed: boolean; onInstall: () => void }) {
  return <div className="page-content feature-page"><div className="welcome-row"><div><div className="eyebrow date-eyebrow">MAKE IT FEEL LIKE YOURS</div><h1>Your space<span className="hello-period">.</span></h1><p className="page-subtitle">A few preferences to help FocusOS work with you.</p></div></div><section className="profile-card"><div className="profile-avatar">S</div><div><h2>Sam</h2><p>Personal workspace · This device</p></div><button className="button-secondary">Edit profile</button></section><div className="settings-grid"><SettingsCard icon={CalendarDays} title="Your availability" detail="Set the hours that work for you." action="Set working hours" /><SettingsCard icon={Bell} title="Gentle reminders" detail="Choose what you’d like a nudge about." action="Manage notifications" /><SettingsCard icon={Download} title="Install FocusOS" detail={installed ? 'FocusOS is on your home screen.' : installAvailable ? 'Add FocusOS to your phone for quick access.' : 'In Chrome, open ⋮ and choose Install app or Add to Home screen.'} action={installed ? 'Installed' : installAvailable ? 'Install now' : 'Available in Chrome menu'} onClick={installAvailable ? onInstall : undefined} /><SettingsCard icon={Settings2} title="Your data" detail="This prototype saves tasks in this browser on this device." action="Local storage · Private to this device" /></div><div className="privacy-note"><Check size={16} /><span>Your tasks are stored locally in this browser. Cloud sync and account sign-in will be added in a later phase.</span></div></div>
}

function SettingsCard({ icon: Icon, title, detail, action, onClick }: { icon: typeof Settings2; title: string; detail: string; action: string; onClick?: () => void }) {
  return <article className="settings-card"><div className="settings-card-icon"><Icon size={18} /></div><div className="settings-copy"><strong>{title}</strong><p>{detail}</p><button className="subtle-button" onClick={onClick}>{action} <ArrowRight size={13} /></button></div></article>
}

function MobileNav({ page, setPage }: { page: Page; setPage: (page: Page) => void }) {
  return <nav className="mobile-nav" aria-label="Mobile navigation">{pages.map(({ name, icon: Icon }) => <button key={name} className={page === name ? 'mobile-active' : ''} onClick={() => setPage(name)}><Icon size={20} strokeWidth={page === name ? 2.2 : 1.8} /><span>{name}</span></button>)}</nav>
}

function AddTaskDialog({ onClose, onAdd }: { onClose: () => void; onAdd: (title: string, minutes: number) => void }) {
  const [title, setTitle] = useState('')
  const [minutes, setMinutes] = useState('30')
  const submit = (event: FormEvent) => { event.preventDefault(); if (title.trim()) onAdd(title.trim(), Math.max(1, Number(minutes) || 30)) }
  useEffect(() => { const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose() }; window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey) }, [onClose])
  return <div className="modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) onClose() }}><form className="task-dialog" onSubmit={submit}><div className="dialog-top"><div><span className="eyebrow">MAKE A LITTLE PROGRESS</span><h2>Add a task</h2></div><button type="button" className="icon-button" onClick={onClose} aria-label="Close"><X size={18} /></button></div><label className="form-label">What would you like to do?<input autoFocus value={title} onChange={event => setTitle(event.target.value)} placeholder="A small, clear next step…" maxLength={120} required /></label><label className="form-label">Estimated time<select value={minutes} onChange={event => setMinutes(event.target.value)}><option value="15">15 minutes</option><option value="30">30 minutes</option><option value="45">45 minutes</option><option value="60">1 hour</option><option value="90">1 hour 30 minutes</option></select></label><div className="dialog-actions"><button type="button" className="button-secondary" onClick={onClose}>Cancel</button><button type="submit" className="button-primary"><Plus size={16} /> Add task</button></div></form></div>
}
