import { useEffect, useState, type ReactNode } from 'react'
import './dashboard.css'

type Tab = 'dashboard' | 'add' | 'history' | 'analytics'
type Period = 'week' | 'month' | 'year'
type HistoryPeriod = 'today' | 'week' | 'month' | 'all'
type IconName = 'history' | 'plus' | 'analytics' | 'dashboard' | 'food' | 'transport' | 'shopping' | 'bills' | 'health' | 'entertainment' | 'other' | 'filter' | 'back' | 'calendar' | 'wallet'
type Category = { id: string; label: string; icon: IconName; color: string; type: 'expense' | 'income' }
type Tracker = { id: string; name: string; kind: string; color: string; budget: number; categories: Category[] }
type Transaction = { id: string; amount: number; categoryId: string; note: string; date: string; payment: 'UPI' | 'Cash' | 'Card'; type: 'expense' | 'income'; trackerId: string }

const categories: Category[] = [
  { id: 'food', label: 'Food', icon: 'food', color: '#ff5a3d', type: 'expense' },
  { id: 'transport', label: 'Transport', icon: 'transport', color: '#ff9d2e', type: 'expense' },
  { id: 'shopping', label: 'Shopping', icon: 'shopping', color: '#b05cff', type: 'expense' },
  { id: 'bills', label: 'Bills', icon: 'bills', color: '#e03aa8', type: 'expense' },
  { id: 'health', label: 'Health', icon: 'health', color: '#6a5cff', type: 'expense' },
  { id: 'entertainment', label: 'Fun', icon: 'entertainment', color: '#ff4f9a', type: 'expense' },
  { id: 'other', label: 'Other', icon: 'other', color: '#a79bc4', type: 'expense' },
]
const incomeCategories: Category[] = [
  { id: 'sales', label: 'Sales', icon: 'analytics', color: '#ff7a2f', type: 'income' },
  { id: 'salary', label: 'Salary', icon: 'wallet', color: '#8f7bff', type: 'income' },
  { id: 'freelance', label: 'Freelance', icon: 'bills', color: '#b05cff', type: 'income' },
  { id: 'investment', label: 'Returns', icon: 'analytics', color: '#e03aa8', type: 'income' },
  { id: 'other-income', label: 'Other', icon: 'other', color: '#a79bc4', type: 'income' },
]
const businessCategories: Category[] = [
  { id: 'material-purchase', label: 'Material purchase', icon: 'shopping', color: '#ff5a3d', type: 'expense' },
  { id: 'transport', label: 'Transport', icon: 'transport', color: '#ff9d2e', type: 'expense' },
  { id: 'bills', label: 'Bills', icon: 'bills', color: '#e03aa8', type: 'expense' },
  { id: 'customer-payment', label: 'Customer payment', icon: 'wallet', color: '#ff7a2f', type: 'income' },
  { id: 'sales', label: 'Sales', icon: 'analytics', color: '#8f7bff', type: 'income' },
]
const allCategories = [...categories, ...incomeCategories, ...businessCategories]
const defaultCategories = (kind: string) => (kind === 'Business' ? businessCategories : [...categories, ...incomeCategories]).map((category) => ({ ...category }))
const starterTrackers: Tracker[] = [
  { id: 'personal', name: 'Personal', kind: 'Personal', color: '#ff7a2f', budget: 12000, categories: defaultCategories('Personal') },
  { id: 'business', name: 'My Business', kind: 'Business', color: '#b05cff', budget: 50000, categories: defaultCategories('Business') },
]
const trackerColors = ['#ff7a2f', '#b05cff', '#8f7bff', '#e03aa8', '#ff4f9a', '#ff5a3d']

const now = new Date()
const today = localDate(now)
const starterTransactions: Transaction[] = [{
  id: 'welcome-expense', amount: 681, categoryId: 'transport', note: 'Morning commute',
  date: new Date(new Date().setHours(8, 55, 0, 0)).toISOString(), payment: 'UPI', type: 'expense', trackerId: 'personal',
}]

const legacy: Record<string, string> = { '#ff746c': '#ff5a3d', '#51d8c5': '#ff9d2e', '#b59cff': '#b05cff', '#f4bd63': '#e03aa8', '#61b6ff': '#6a5cff', '#ff8fc3': '#ff4f9a', '#a6adbb': '#a79bc4', '#60dec9': '#ff7a2f', '#71c7ff': '#8f7bff' }
const recolor = (c: string) => legacy[c] ?? c

function dayLabel(day: string) {
  const d = new Date(`${day}T12:00:00`)
  const text = d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
  const diff = Math.round((+new Date(`${today}T12:00:00`) - +d) / 864e5)
  return diff === 0 ? `Today, ${text}` : diff === 1 ? `Yesterday, ${text}` : text
}

function localDate(date: Date) {
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 10)
}

function money(value: number, decimals = false) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency', currency: 'INR', maximumFractionDigits: decimals ? 2 : 0, minimumFractionDigits: decimals ? 2 : 0,
  }).format(value)
}

function fyStart() {
  const d = new Date()
  return new Date(d.getMonth() >= 3 ? d.getFullYear() : d.getFullYear() - 1, 3, 1)
}

function Icon({ name, size = 22 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, ReactNode> = {
    history: <><path d="M5 6h14M5 12h14M5 18h14" /><path d="M3 6h.01M3 12h.01M3 18h.01" /></>,
    plus: <><circle cx="12" cy="12" r="8" /><path d="M12 8v8M8 12h8" /></>,
    analytics: <><path d="M4 19V9M10 19V5M16 19v-7M22 19V3" /><path d="M2 19h22" /></>,
    dashboard: <><rect x="3" y="3" width="8" height="8" rx="2" /><rect x="13" y="3" width="8" height="5" rx="2" /><rect x="13" y="10" width="8" height="11" rx="2" /><rect x="3" y="13" width="8" height="8" rx="2" /></>,
    food: <><path d="M7 3v8M4 3v5c0 2 1.3 3 3 3s3-1 3-3V3M7 11v10" /><path d="M16 3c-2 2-3 5-3 8h4v10M17 3v8" /></>,
    transport: <><path d="M5 17h14l-1-7-2-3H8l-2 3-1 7Z" /><path d="M7 10h10M8 17v2M16 17v2" /><circle cx="8" cy="14" r=".7" fill="currentColor" /><circle cx="16" cy="14" r=".7" fill="currentColor" /></>,
    shopping: <><path d="M5 8h14l-1 13H6L5 8Z" /><path d="M9 10V6a3 3 0 0 1 6 0v4" /></>,
    bills: <><path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z" /><path d="M9 8h6M9 12h6" /></>,
    health: <><path d="M12 21s-8-4.5-8-11a4 4 0 0 1 7-2.6L12 9l1-1.6A4 4 0 0 1 20 10c0 6.5-8 11-8 11Z" /><path d="M9 13h2l1-2 1 4 1-2h2" /></>,
    entertainment: <><rect x="3" y="6" width="18" height="13" rx="3" /><path d="m8 3 4 3 4-3M8 12h4M10 10v4" /><circle cx="17" cy="11" r=".6" fill="currentColor" /><circle cx="17" cy="15" r=".6" fill="currentColor" /></>,
    other: <><circle cx="5" cy="12" r="1" fill="currentColor" /><circle cx="12" cy="12" r="1" fill="currentColor" /><circle cx="19" cy="12" r="1" fill="currentColor" /></>,
    filter: <><path d="M4 7h16M7 17h10" /><circle cx="9" cy="7" r="2" fill="var(--surface)" /><circle cx="15" cy="17" r="2" fill="var(--surface)" /></>,
    back: <path d="m15 18-6-6 6-6" />,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M8 3v4M16 3v4M3 10h18" /></>,
    wallet: <><path d="M4 6h14a2 2 0 0 1 2 2v11H4a2 2 0 0 1-2-2V6a3 3 0 0 1 3-3h12v3" /><path d="M15 11h5v4h-5a2 2 0 0 1 0-4Z" /></>,
  }
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{paths[name]}</svg>
}

function categoryFor(id: string, options: Category[] = allCategories) {
  return options.find((category) => category.id === id) ?? allCategories.find((category) => category.id === id) ?? { ...categories[6], label: 'Archived option' }
}

function inPeriod(dateString: string, period: HistoryPeriod | Period) {
  const date = new Date(dateString)
  const current = new Date()
  if (period === 'all') return true
  if (period === 'today') return localDate(date) === localDate(current)
  if (period === 'week') {
    const start = new Date(current); start.setDate(current.getDate() - 7)
    return date >= start
  }
  if (period === 'month') return date.getMonth() === current.getMonth() && date.getFullYear() === current.getFullYear()
  return date.getFullYear() === current.getFullYear()
}

function AppNav({ tab, setTab }: { tab: Tab; setTab: (tab: Tab) => void }) {
  const items: { id: Tab; label: string; icon: IconName }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
    { id: 'add', label: 'Add entry', icon: 'plus' },
    { id: 'history', label: 'History', icon: 'history' },
    { id: 'analytics', label: 'Insights', icon: 'analytics' },
  ]
  return <nav className="app-nav" aria-label="Primary navigation">
    <div className="brand"><span className="brand-mark"><Icon name="wallet" size={20} /></span><span>Pennywise</span></div>
    {items.map((item) => <button key={item.id} className={tab === item.id ? 'active' : ''} onClick={() => setTab(item.id)}>
      <span className="nav-icon"><Icon name={item.icon} size={23} /></span><span>{item.label}</span>
    </button>)}
  </nav>
}

function Segment<T extends string>({ value, onChange, options }: { value: T; onChange: (value: T) => void; options: { value: T; label: string }[] }) {
  return <div className="segment">{options.map((option) => <button key={option.value} className={value === option.value ? 'active' : ''} onClick={() => onChange(option.value)}>{option.label}</button>)}</div>
}

function DashboardView({ trackers, transactions }: { trackers: Tracker[]; transactions: Transaction[] }) {
  const start = fyStart()
  const fyLabel = `FY ${start.getFullYear()}-${String(start.getFullYear() + 1).slice(2)}`
  const inFY = transactions.filter((t) => new Date(t.date) >= start)
  const kindOf = new Map(trackers.map((t) => [t.id, t.kind]))
  const sum = (items: Transaction[], type: Transaction['type']) => items.filter((i) => i.type === type).reduce((s, i) => s + i.amount, 0)
  const biz = inFY.filter((t) => kindOf.get(t.trackerId) === 'Business')
  const per = inFY.filter((t) => kindOf.get(t.trackerId) !== 'Business')
  const bizIn = sum(biz, 'income'), bizOut = sum(biz, 'expense')
  const perIn = sum(per, 'income'), perOut = sum(per, 'expense')
  const totalIn = bizIn + perIn, totalOut = bizOut + perOut, net = totalIn - totalOut
  const pct = (a: number, b: number) => `${Math.round(a / Math.max(b, 1) * 100)}%`
  const bizMax = Math.max(bizIn, bizOut, 1), perMax = Math.max(perIn, perOut, 1)
  const spend = new Map<string, { label: string; color: string; amount: number }>()
  inFY.filter((t) => t.type === 'expense').forEach((t) => {
    const tracker = trackers.find((x) => x.id === t.trackerId)
    const c = categoryFor(t.categoryId, tracker?.categories)
    const entry = spend.get(c.label) ?? { label: c.label, color: c.color, amount: 0 }
    entry.amount += t.amount
    spend.set(c.label, entry)
  })
  const top = [...spend.values()].sort((a, b) => b.amount - a.amount).slice(0, 5)
  const topMax = Math.max(...top.map((c) => c.amount), 1)
  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(new Date().getFullYear(), new Date().getMonth() - 5 + i, 1)
    const value = transactions.filter((t) => { const x = new Date(t.date); return x.getFullYear() === d.getFullYear() && x.getMonth() === d.getMonth() }).reduce((s, t) => s + (t.type === 'income' ? t.amount : -t.amount), 0)
    return { label: d.toLocaleDateString('en-IN', { month: 'short' }), value }
  })
  const monthMax = Math.max(...months.map((m) => Math.abs(m.value)), 1)
  return <section className="view">
    <header className="page-header"><div><p className="eyebrow">Overview</p><h1>Dashboard</h1></div><span className="db-label">{fyLabel}</span></header>
    <div className="db-hero">
      <div className="db-label">Net this year</div>
      <div className={`db-big ${net >= 0 ? 'db-g' : 'db-r'}`}>{money(net)}</div>
      <div className="db-sub">Business + Personal books</div>
      <div className="db-row" style={{ marginTop: 12 }}>
        <div><div className="db-label">Income</div><strong>{money(totalIn)}</strong></div>
        <div style={{ textAlign: 'right' }}><div className="db-label">Expense</div><strong className="db-r">{money(totalOut)}</strong></div>
      </div>
    </div>
    <div className="db-grid">
      <div className="db-card">
        <div className="db-label">Business</div>
        <div className={`db-val ${bizIn - bizOut >= 0 ? 'db-g' : 'db-r'}`}>{money(bizIn - bizOut)}</div>
        <div className="db-small">Income {money(bizIn)}</div>
        <div className="db-bar"><i style={{ width: pct(bizIn, bizMax), background: '#a78bfa' }} /></div>
        <div className="db-small">Expense {money(bizOut)}</div>
        <div className="db-bar"><i style={{ width: pct(bizOut, bizMax), background: '#ff5c93' }} /></div>
      </div>
      <div className="db-card">
        <div className="db-label">Personal</div>
        <div className={`db-val ${perIn - perOut >= 0 ? 'db-g' : 'db-r'}`}>{money(perIn - perOut)}</div>
        <div className="db-small">Income {money(perIn)}</div>
        <div className="db-bar"><i style={{ width: pct(perIn, perMax), background: '#a78bfa' }} /></div>
        <div className="db-small">Expense {money(perOut)}</div>
        <div className="db-bar"><i style={{ width: pct(perOut, perMax), background: '#ff5c93' }} /></div>
      </div>
    </div>
    <div className="db-card">
      <div className="db-label">Monthly net, last 6 months</div>
      <div className="db-months">{months.map((m, i) => <div key={i}><div className="db-col"><i className={m.value >= 0 ? 'up' : 'down'} style={{ height: `${Math.round(Math.abs(m.value) / monthMax * 40)}px` }} /></div><small>{m.label}</small></div>)}</div>
    </div>
    <div className="db-card">
      <div className="db-label" style={{ marginBottom: 8 }}>Your books this year</div>
      {trackers.map((t) => {
        const items = inFY.filter((x) => x.trackerId === t.id)
        const n = sum(items, 'income') - sum(items, 'expense')
        return <div className="db-book" key={t.id}><span><i className="db-dot" style={{ background: t.color }} />{t.name}</span><strong className={n >= 0 ? 'db-g' : 'db-r'}>{money(n)}</strong></div>
      })}
    </div>
    <div className="db-card">
      <div className="db-label" style={{ marginBottom: 8 }}>Top spending this year</div>
      {top.length ? top.map((c) => <div key={c.label} style={{ marginBottom: 8 }}>
        <div className="db-row"><span>{c.label}</span><span>{money(c.amount)}</span></div>
        <div className="db-bar"><i style={{ width: pct(c.amount, topMax), background: c.color }} /></div>
      </div>) : <div className="db-sub">Add a debit to see your top spending.</div>}
    </div>
    <div className="db-grid">
      <div className="db-card db-soon"><div className="db-label">Stock market</div><div className="db-sub" style={{ marginTop: 6 }}>Coming soon</div></div>
      <div className="db-card db-soon"><div className="db-label">Savings</div><div className="db-sub" style={{ marginTop: 6 }}>Coming soon</div></div>
      <div className="db-card db-soon"><div className="db-label">Investments</div><div className="db-sub" style={{ marginTop: 6 }}>Coming soon</div></div>
    </div>
  </section>
}

function HistoryView({ transactions, categoryOptions, trackers, allTransactions, onDelete }: { transactions: Transaction[]; categoryOptions: Category[]; trackers: Tracker[]; allTransactions: Transaction[]; onDelete: (id: string) => void }) {
  const [period, setPeriod] = useState<HistoryPeriod>('month')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [typeFilter, setTypeFilter] = useState<'all' | 'expense' | 'income'>('all')
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [exportOpen, setExportOpen] = useState(false)
  const [exportFrom, setExportFrom] = useState(() => `${new Date().getMonth() >= 3 ? new Date().getFullYear() : new Date().getFullYear() - 1}-04-01`)
  const [exportTo, setExportTo] = useState(today)
  const filtered = transactions.filter((e) => inPeriod(e.date, period)).filter((e) => categoryFilter === 'all' || e.categoryId === categoryFilter).filter((e) => typeFilter === 'all' || e.type === typeFilter).sort((a, b) => +new Date(b.date) - +new Date(a.date))
  const groups = Object.entries(filtered.reduce<Record<string, Transaction[]>>((acc, item) => { (acc[localDate(new Date(item.date))] ||= []).push(item); return acc }, {}))
  const income = filtered.filter((item) => item.type === 'income').reduce((sum, item) => sum + item.amount, 0)
  const spent = filtered.filter((item) => item.type === 'expense').reduce((sum, item) => sum + item.amount, 0)
  const exportTransactions = allTransactions.filter((transaction) => {
    const date = localDate(new Date(transaction.date))
    return (!exportFrom || date >= exportFrom) && (!exportTo || date <= exportTo)
  }).sort((a, b) => +new Date(a.date) - +new Date(b.date))
  const exportExcel = async () => {
    const { exportLedger } = await import('./exportLedger')
    const kindOf = new Map(trackers.map((tracker) => [tracker.id, tracker.kind]))
    const allOptions = trackers.flatMap((tracker) => tracker.categories)
    const rows = exportTransactions.map((item) => ({ kind: kindOf.get(item.trackerId), date: localDate(new Date(item.date)), description: item.note || categoryFor(item.categoryId, allOptions).label, income: item.type === 'income' ? item.amount : 0, expense: item.type === 'expense' ? item.amount : 0, payment: item.payment }))
    await exportLedger({ business: rows.filter((row) => row.kind === 'Business'), personal: rows.filter((row) => row.kind !== 'Business'), filename: `Ledger-${exportFrom}-to-${exportTo}.xlsx` })
  }
  return <section className="view">
    <header className="page-header"><div><p className="eyebrow">Your money</p><h1>Transactions</h1></div>
      <div className="header-actions"><button className={`export-toggle ${exportOpen ? 'active' : ''}`} onClick={() => setExportOpen(!exportOpen)}>Export Excel</button><button className={`icon-button ${filtersOpen ? 'active' : ''}`} aria-label="Filter transactions" onClick={() => setFiltersOpen(!filtersOpen)}><Icon name="filter" /></button></div>
    </header>
    <Segment value={period} onChange={setPeriod} options={[{ value: 'today', label: 'Today' }, { value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }, { value: 'all', label: 'All' }]} />
    {exportOpen && <div className="export-panel"><div><label>From<input type="date" value={exportFrom} max={exportTo} onChange={(event) => setExportFrom(event.target.value)} /></label><label>To<input type="date" value={exportTo} min={exportFrom} onChange={(event) => setExportTo(event.target.value)} /></label></div><button disabled={!exportTransactions.length || !exportFrom || !exportTo} onClick={exportExcel}>Download ledger ({exportTransactions.length} rows)</button></div>}
    {filtersOpen && <><div className="type-filter"><button className={typeFilter === 'all' ? 'active' : ''} onClick={() => setTypeFilter('all')}>All</button><button className={typeFilter === 'income' ? 'active income' : ''} onClick={() => setTypeFilter('income')}>Credit</button><button className={typeFilter === 'expense' ? 'active expense' : ''} onClick={() => setTypeFilter('expense')}>Debit</button></div>
      <div className="filter-row"><button className={categoryFilter === 'all' ? 'active' : ''} onClick={() => setCategoryFilter('all')}>All categories</button>
      {categoryOptions.map((c) => <button key={c.id} className={categoryFilter === c.id ? 'active' : ''} onClick={() => setCategoryFilter(c.id)}>{c.label}</button>)}</div></>}
    {filtered.length ? groups.map(([day, items]) => <div key={day}>
      <div className="section-title"><span>{dayLabel(day)}</span><strong>{items.length} {items.length === 1 ? 'entry' : 'entries'}</strong></div>
      <div className="expense-list">{items.map((transaction) => {
        const category = categoryFor(transaction.categoryId, categoryOptions)
        return <article className="expense-row" key={transaction.id}>
          <span className="category-icon" style={{ '--category': category.color } as React.CSSProperties}><Icon name={category.icon} /></span>
          <div className="expense-copy"><strong>{category.label} <small className="pay-mode">({transaction.payment})</small></strong>{transaction.note && <span>{transaction.note}</span>}</div>
          <div className={`expense-amount ${transaction.type}`}><strong>{transaction.type === 'income' ? '+' : '−'}{money(transaction.amount)}</strong><span>{new Date(transaction.date).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}</span></div>
          <button className="delete-button" aria-label={`Delete ${category.label} transaction`} onClick={() => onDelete(transaction.id)}>×</button>
        </article>
      })}</div></div>) : <div className="empty-state"><span><Icon name="history" size={28} /></span><h2>No transactions here</h2><p>Try another filter or add your first entry.</p></div>}
    <aside className="flow-summary"><div><span>Credit</span><strong className="income">+{money(income)}</strong></div><div><span>Debit</span><strong>−{money(spent)}</strong></div><div><span>Net balance</span><strong className={income - spent >= 0 ? 'income' : ''}>{money(income - spent)}</strong></div></aside>
  </section>
}

function AddView({ tracker, onSave, onCategoriesChange }: { tracker: Tracker; onSave: (transaction: Transaction) => void; onCategoriesChange: (categories: Category[]) => void }) {
  const [amount, setAmount] = useState('')
  const [categoryId, setCategoryId] = useState(() => tracker.categories.find((category) => category.type === 'expense')?.id ?? '')
  const [type, setType] = useState<Transaction['type']>('expense')
  const [date, setDate] = useState(today)
  const [note, setNote] = useState('')
  const [payment, setPayment] = useState<Transaction['payment']>('UPI')
  const [manageOpen, setManageOpen] = useState(false)
  const [newCategory, setNewCategory] = useState('')
  const visibleCategories = tracker.categories.filter((category) => category.type === type)
  const changeType = (nextType: Transaction['type']) => {
    setType(nextType)
    setCategoryId(tracker.categories.find((category) => category.type === nextType)?.id ?? '')
  }
  const addCategory = () => {
    if (!newCategory.trim()) return
    const category: Category = { id: `${newCategory.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${crypto.randomUUID().slice(0, 5)}`, label: newCategory.trim(), icon: 'other', color: tracker.color, type }
    onCategoriesChange([...tracker.categories, category])
    setCategoryId(category.id)
    setNewCategory('')
  }
  const deleteCategory = (id: string) => {
    const next = tracker.categories.filter((category) => category.id !== id)
    onCategoriesChange(next)
    if (categoryId === id) setCategoryId(next.find((category) => category.type === type)?.id ?? '')
  }
  const press = (key: string) => {
    if (key === 'back') return setAmount((value) => value.slice(0, -1))
    if (key === '.' && amount.includes('.')) return
    if (amount.includes('.') && amount.split('.')[1].length >= 2) return
    if (amount.length < 8) setAmount((value) => `${value}${key}`)
  }
  const save = () => {
    if (!Number(amount) || !categoryId) return
    const selected = new Date(`${date}T${new Date().toTimeString().slice(0, 8)}`)
    onSave({ id: crypto.randomUUID(), amount: Number(amount), categoryId, note: note.trim(), date: selected.toISOString(), payment, type, trackerId: tracker.id })
    setAmount(''); setNote('')
  }
  return <section className="view add-view">
    <div className="transaction-type"><button className={type === 'expense' ? 'active expense' : ''} onClick={() => changeType('expense')}>Debit</button><button className={type === 'income' ? 'active income' : ''} onClick={() => changeType('income')}>Credit</button></div>
    <header className="entry-header"><p>Add {type === 'income' ? 'credit' : 'debit'} to {tracker.name}</p><h1><span>₹</span>{amount || '0'}</h1></header>
    <div className="category-scroller" aria-label={`${type} category`}>{visibleCategories.map((category) =>
      <button key={category.id} onClick={() => setCategoryId(category.id)} className={categoryId === category.id ? 'active' : ''} style={{ '--category': category.color } as React.CSSProperties}>
        <span><Icon name={category.icon} /></span>{category.label}
      </button>)}<button className="manage-category-button" onClick={() => setManageOpen(!manageOpen)}><span><Icon name="plus" /></span>Manage options</button></div>
    {manageOpen && <div className="category-manager">
      <div className="manager-heading"><div><strong>{type === 'income' ? 'Credit' : 'Debit'} options</strong><span>Changes only affect {tracker.name}</span></div><button onClick={() => setManageOpen(false)}>Done</button></div>
      <div className="category-editor-list">{visibleCategories.map((category) => <div key={category.id}><span className="category-icon" style={{ '--category': category.color } as React.CSSProperties}><Icon name={category.icon} size={18} /></span><strong>{category.label}</strong><button onClick={() => deleteCategory(category.id)} aria-label={`Delete ${category.label}`}>Delete</button></div>)}</div>
      <div className="new-category"><input value={newCategory} onChange={(event) => setNewCategory(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') addCategory() }} placeholder={`New ${type === 'income' ? 'credit' : 'debit'} option`} /><button disabled={!newCategory.trim()} onClick={addCategory}>Add</button></div>
    </div>}
    <div className="entry-fields">
      <label className="date-field"><Icon name="calendar" size={19} /><input type="date" value={date} onChange={(event) => setDate(event.target.value)} /></label>
      <div className="payment-toggle">{(['UPI', 'Cash', 'Card'] as const).map((option) => <button key={option} className={payment === option ? 'active' : ''} onClick={() => setPayment(option)}>{option}</button>)}</div>
      <input className="note-input" value={note} maxLength={60} onChange={(event) => setNote(event.target.value)} placeholder="Add a note (optional)" aria-label="Transaction note" />
    </div>
    <div className="keypad">{['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'back'].map((key) =>
      <button key={key} onClick={() => press(key)} aria-label={key === 'back' ? 'Delete last digit' : key}>{key === 'back' ? <Icon name="back" size={28} /> : key}</button>)}</div>
    <button className={`save-button ${type}`} disabled={!Number(amount) || !categoryId} onClick={save}>Save {type === 'income' ? 'credit' : 'debit'}</button>
  </section>
}

function AnalyticsView({ transactions: allTransactions, trackers, initialId, setBudget }: { transactions: Transaction[]; trackers: Tracker[]; initialId: string; setBudget: (id: string, value: number) => void }) {
  const [bookId, setBookId] = useState(initialId)
  useEffect(() => setBookId(initialId), [initialId])
  const isAll = bookId === 'all'
  const found = trackers.find((t) => t.id === bookId) ?? trackers[0]
  const tracker: Tracker = isAll
    ? { id: 'all', name: 'All books', kind: 'All', color: '#ff7a2f', budget: trackers.reduce((s, t) => s + t.budget, 0), categories: trackers.flatMap((t) => t.categories).filter((c, i, a) => a.findIndex((x) => x.id === c.id) === i) }
    : found
  const transactions = isAll ? allTransactions : allTransactions.filter((t) => t.trackerId === tracker.id)
  const [period, setPeriod] = useState<Period>('month')
  const debitCategories = tracker.categories.filter((category) => category.type === 'expense')
  const [chartCategory, setChartCategory] = useState('all')
  const [hover, setHover] = useState<string | null>(null)
  const filtered = transactions.filter((e) => inPeriod(e.date, period))
  const expenses = filtered.filter((item) => item.type === 'expense')
  const income = filtered.filter((item) => item.type === 'income').reduce((sum, item) => sum + item.amount, 0)
  const total = expenses.reduce((sum, item) => sum + item.amount, 0)
  const breakdown = debitCategories.map((category) => ({ ...category, amount: expenses.filter((e) => e.categoryId === category.id).reduce((sum, item) => sum + item.amount, 0) })).filter((c) => c.amount > 0).sort((a, b) => b.amount - a.amount)
  const budgetLeft = Math.max(0, tracker.budget - total)
  const used = tracker.budget ? Math.min(100, Math.round(total / tracker.budget * 100)) : 0
  const selectedCategory = breakdown.find((category) => category.id === chartCategory)
  const chartTotal = selectedCategory?.amount ?? total
  const maxAmount = Math.max(...breakdown.map((c) => c.amount), 1)
  const pt = (angle: number, radius: number) => `${150 + Math.cos(angle) * radius} ${150 + Math.sin(angle) * radius}`
  let cursor = -Math.PI / 2
  const wedges = breakdown.map((c) => {
    const span = c.amount / Math.max(total, 1) * Math.PI * 2
    const a0 = cursor + 0.025, a1 = cursor + span - 0.025
    cursor += span
    const r = 66 + 68 * Math.sqrt(c.amount / maxAmount), big = a1 - a0 > Math.PI ? 1 : 0
    return { ...c, mid: (a0 + a1) / 2, d: `M${pt(a0, 46)} L${pt(a0, r)} A${r} ${r} 0 ${big} 1 ${pt(a1, r)} L${pt(a1, 46)} A46 46 0 ${big} 0 ${pt(a0, 46)}Z` }
  })
  const focusId = hover ?? (chartCategory !== 'all' ? chartCategory : null)
  const focus = breakdown.find((c) => c.id === focusId)
  return <section className="view">
    <header className="page-header"><div><p className="eyebrow">Overview</p><h1>Spending</h1></div></header>
    <div className="filter-row">
      <button className={isAll ? 'active' : ''} onClick={() => { setBookId('all'); setChartCategory('all') }}>All books</button>
      {trackers.map((t) => <button key={t.id} className={bookId === t.id ? 'active' : ''} onClick={() => { setBookId(t.id); setChartCategory('all') }}>{t.name}</button>)}
    </div>
    <Segment value={period} onChange={setPeriod} options={[{ value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }, { value: 'year', label: 'Year' }]} />
    <div className="metric-grid three"><article><span>Credit</span><strong className="income">{money(income)}</strong></article><article><span>Debit</span><strong>{money(total)}</strong></article><article><span>Net cashflow</span><strong className={income - total >= 0 ? 'income' : ''}>{money(income - total)}</strong></article></div>
    <div className="budget-card"><div><span>{tracker.name} monthly budget</span><label>₹<input type="number" min="0" value={tracker.budget} readOnly={isAll} onChange={(e) => { if (!isAll) setBudget(tracker.id, Number(e.target.value)) }} aria-label="Monthly budget" /></label></div>
      <div className="progress"><span style={{ width: `${used}%` }} /></div><p>{used}% used · {money(budgetLeft)} remaining</p></div>
    <div className="trend-card">
      <div className="card-heading"><div><span>Debit distribution</span><strong>{selectedCategory?.label ?? 'All categories'}</strong></div><span>{money(chartTotal)}</span></div>
      <div className="pie-layout">
        {wedges.length ? <svg className="polar-chart" viewBox="-14 -14 328 328" role="img" aria-label="Debit distribution by category">
          <defs>{wedges.map((c) => <radialGradient key={c.id} id={`g-${c.id}`} gradientUnits="userSpaceOnUse" cx="150" cy="150" r="140"><stop offset="0.3" stopColor={c.color} stopOpacity=".3" /><stop offset="1" stopColor={c.color} /></radialGradient>)}</defs>
          <circle cx="150" cy="150" r="142" className="polar-ring" />
          {wedges.map((c) => {
            const on = focusId === c.id
            return <path key={c.id} d={c.d} fill={`url(#g-${c.id})`} tabIndex={0} aria-label={`${c.label} ${money(c.amount)}`} className={`wedge ${on ? 'on' : ''} ${focusId && !on ? 'dim' : ''}`}
              style={on ? { transform: `translate(${Math.cos(c.mid) * 14}px, ${Math.sin(c.mid) * 14}px) scale(1.07)`, filter: `drop-shadow(0 4px 14px ${c.color})` } : undefined}
              onMouseEnter={() => setHover(c.id)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(c.id)} onBlur={() => setHover(null)} onClick={() => setChartCategory(chartCategory === c.id ? 'all' : c.id)} />
          })}
          <text x="150" y="146" textAnchor="middle" className="polar-small">{focus ? `${focus.label} ${Math.round(focus.amount / Math.max(total, 1) * 100)}%` : 'Total'}</text>
          <text x="150" y="166" textAnchor="middle" className="polar-big">{money(focus?.amount ?? total)}</text>
        </svg> : <div className="empty-inline">Add a debit to see your chart.</div>}
        <div className="pie-legend">
          <button className={chartCategory === 'all' ? 'active' : ''} onClick={() => setChartCategory('all')}><i style={{ background: 'linear-gradient(135deg, #ff5a3d, #b05cff, #ff7a2f)' }} /><span><strong>All categories</strong><small>{money(total)}</small></span></button>
          {breakdown.map((category) => <button key={category.id} className={focusId === category.id ? 'active' : ''} onMouseEnter={() => setHover(category.id)} onMouseLeave={() => setHover(null)} onClick={() => setChartCategory(chartCategory === category.id ? 'all' : category.id)}><i style={{ background: category.color }} /><span><strong>{category.label}</strong><small>{Math.round(category.amount / Math.max(total, 1) * 100)}% · {money(category.amount)}</small></span></button>)}
        </div>
      </div>
    </div>
    <div className="category-card">
      <div className="card-heading"><div><span>By category</span><strong>Where it went</strong></div><span>{money(total)}</span></div>
      {breakdown.length ? breakdown.map((category) => {
        const share = total ? Math.round(category.amount / total * 100) : 0
        return <div className="category-stat" key={category.id}>
          <span className="category-icon" style={{ '--category': category.color } as React.CSSProperties}><Icon name={category.icon} size={20} /></span>
          <div><div><strong>{category.label}</strong><span>{money(category.amount)}</span></div><div className="progress"><span style={{ width: `${share}%`, background: category.color }} /></div><small>{share}% of spending</small></div>
        </div>
      }) : <div className="empty-inline">Add a debit to see your spending breakdown.</div>}
    </div>
  </section>
}

function WorkspaceBar({ trackers, activeId, onSelect, onAdd }: { trackers: Tracker[]; activeId: string; onSelect: (id: string) => void; onAdd: () => void }) {
  const active = trackers.find((tracker) => tracker.id === activeId) ?? trackers[0]
  return <div className="workspace-bar">
    <div className="mobile-brand"><span className="brand-mark"><Icon name="wallet" size={18} /></span><strong>Pennywise</strong></div>
    <div className="workspace-current"><span style={{ background: active.color }} /><div><small>Tracking book</small>
      <select value={activeId} onChange={(event) => onSelect(event.target.value)} aria-label="Choose tracking book">
        {trackers.map((tracker) => <option key={tracker.id} value={tracker.id}>{tracker.name}</option>)}
      </select></div>
    </div>
    <button onClick={onAdd}><Icon name="plus" size={18} /><span>New book</span></button>
  </div>
}

function NewTrackerDialog({ onClose, onCreate }: { onClose: () => void; onCreate: (tracker: Tracker) => void }) {
  const [name, setName] = useState('')
  const [kind, setKind] = useState('Business')
  const [budget, setBudget] = useState('')
  const [color, setColor] = useState(trackerColors[0])
  const create = () => {
    if (!name.trim()) return
    onCreate({ id: crypto.randomUUID(), name: name.trim(), kind, color, budget: Number(budget) || 0, categories: defaultCategories(kind) })
  }
  return <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
    <section className="dialog" role="dialog" aria-modal="true" aria-labelledby="new-book-title">
      <div className="dialog-heading"><div><p className="eyebrow">New tracking book</p><h2 id="new-book-title">What do you want to track?</h2></div><button onClick={onClose} aria-label="Close">×</button></div>
      <p className="dialog-intro">Create as many separate books as you need. Every book keeps its own credits, debits, budget, options, and reports.</p>
      <label>Book name<input autoFocus value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Clothing business" /></label>
      <label>Book type<select value={kind} onChange={(event) => setKind(event.target.value)}>
        <option>Business</option><option>Personal</option><option>Freelance</option><option>Property</option><option>Travel</option><option>Other</option>
      </select></label>
      <label>Monthly debit budget<input type="number" min="0" value={budget} onChange={(event) => setBudget(event.target.value)} placeholder="Optional" /></label>
      <div className="color-field"><span>Book color</span><div>{trackerColors.map((option) => <button key={option} className={color === option ? 'active' : ''} style={{ background: option }} onClick={() => setColor(option)} aria-label={`Choose color ${option}`} />)}</div></div>
      <button className="create-book" disabled={!name.trim()} onClick={create}>Create tracking book</button>
    </section>
  </div>
}

export default function App() {
  const [tab, setTab] = useState<Tab>('dashboard')
  const [trackers, setTrackers] = useState<Tracker[]>(() => {
    try {
      const saved = localStorage.getItem('pennywise-trackers')
      if (!saved) return starterTrackers
      return JSON.parse(saved).map((tracker: Omit<Tracker, 'categories'> & { categories?: Category[] }) => ({
        ...tracker, color: recolor(tracker.color),
        categories: (tracker.categories?.length ? tracker.categories : defaultCategories(tracker.kind)).map((c) => ({ ...c, color: recolor(c.color) })),
      }))
    } catch { return starterTrackers }
  })
  const [activeTrackerId, setActiveTrackerId] = useState(() => localStorage.getItem('pennywise-active-tracker') || 'personal')
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    try {
      const saved = localStorage.getItem('pennywise-transactions')
      if (saved) return JSON.parse(saved)
      const oldExpenses = localStorage.getItem('pennywise-expenses')
      if (oldExpenses) return JSON.parse(oldExpenses).map((item: Omit<Transaction, 'type' | 'trackerId'>) => ({ ...item, type: 'expense', trackerId: 'personal' }))
      return starterTransactions
    } catch { return starterTransactions }
  })
  const [dialogOpen, setDialogOpen] = useState(false)
  const activeTracker = trackers.find((tracker) => tracker.id === activeTrackerId) ?? trackers[0]
  const activeTransactions = transactions.filter((transaction) => transaction.trackerId === activeTracker.id)
  useEffect(() => localStorage.setItem('pennywise-trackers', JSON.stringify(trackers)), [trackers])
  useEffect(() => localStorage.setItem('pennywise-transactions', JSON.stringify(transactions)), [transactions])
  useEffect(() => localStorage.setItem('pennywise-active-tracker', activeTrackerId), [activeTrackerId])
  const content = tab === 'dashboard'
    ? <DashboardView trackers={trackers} transactions={transactions} />
    : tab === 'add'
      ? <AddView tracker={activeTracker} onSave={(transaction) => { setTransactions((items) => [transaction, ...items]); setTab('history') }} onCategoriesChange={(categories) => setTrackers((items) => items.map((item) => item.id === activeTracker.id ? { ...item, categories } : item))} />
      : tab === 'analytics'
        ? <AnalyticsView transactions={transactions} trackers={trackers} initialId={activeTracker.id} setBudget={(id, budget) => setTrackers((items) => items.map((item) => item.id === id ? { ...item, budget } : item))} />
        : <HistoryView transactions={activeTransactions} categoryOptions={activeTracker.categories} trackers={trackers} allTransactions={transactions} onDelete={(id) => setTransactions((items) => items.filter((transaction) => transaction.id !== id))} />
  const createTracker = (tracker: Tracker) => {
    setTrackers((items) => [...items, tracker])
    setActiveTrackerId(tracker.id)
    setDialogOpen(false)
    setTab('history')
  }
  return <main className="app-shell">
    <AppNav tab={tab} setTab={setTab} />
    <div className={`content-shell ${tab === 'add' ? 'add-mode' : ''}`}><WorkspaceBar trackers={trackers} activeId={activeTracker.id} onSelect={setActiveTrackerId} onAdd={() => setDialogOpen(true)} />{content}</div>
    {dialogOpen && <NewTrackerDialog onClose={() => setDialogOpen(false)} onCreate={createTracker} />}
  </main>
}
