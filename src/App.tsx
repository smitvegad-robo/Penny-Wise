import { useEffect, useMemo, useState, type ReactNode } from 'react'

type Tab = 'history' | 'add' | 'analytics'
type Period = 'week' | 'month' | 'year'
type HistoryPeriod = 'today' | 'week' | 'month' | 'all'
type IconName = 'history' | 'plus' | 'analytics' | 'food' | 'transport' | 'shopping' | 'bills' | 'health' | 'entertainment' | 'other' | 'filter' | 'back' | 'calendar' | 'wallet'
type Category = { id: string; label: string; icon: IconName; color: string; type: 'expense' | 'income' }
type Tracker = { id: string; name: string; kind: string; color: string; budget: number; categories: Category[] }
type Transaction = { id: string; amount: number; categoryId: string; note: string; date: string; payment: 'UPI' | 'Cash' | 'Card'; type: 'expense' | 'income'; trackerId: string }

const categories: Category[] = [
  { id: 'food', label: 'Food', icon: 'food', color: '#ff746c', type: 'expense' },
  { id: 'transport', label: 'Transport', icon: 'transport', color: '#51d8c5', type: 'expense' },
  { id: 'shopping', label: 'Shopping', icon: 'shopping', color: '#b59cff', type: 'expense' },
  { id: 'bills', label: 'Bills', icon: 'bills', color: '#f4bd63', type: 'expense' },
  { id: 'health', label: 'Health', icon: 'health', color: '#61b6ff', type: 'expense' },
  { id: 'entertainment', label: 'Fun', icon: 'entertainment', color: '#ff8fc3', type: 'expense' },
  { id: 'other', label: 'Other', icon: 'other', color: '#a6adbb', type: 'expense' },
]
const incomeCategories: Category[] = [
  { id: 'sales', label: 'Sales', icon: 'analytics', color: '#60dec9', type: 'income' },
  { id: 'salary', label: 'Salary', icon: 'wallet', color: '#71c7ff', type: 'income' },
  { id: 'freelance', label: 'Freelance', icon: 'bills', color: '#b59cff', type: 'income' },
  { id: 'investment', label: 'Returns', icon: 'analytics', color: '#f4bd63', type: 'income' },
  { id: 'other-income', label: 'Other', icon: 'other', color: '#a6adbb', type: 'income' },
]
const businessCategories: Category[] = [
  { id: 'material-purchase', label: 'Material purchase', icon: 'shopping', color: '#ff746c', type: 'expense' },
  { id: 'transport', label: 'Transport', icon: 'transport', color: '#51d8c5', type: 'expense' },
  { id: 'bills', label: 'Bills', icon: 'bills', color: '#f4bd63', type: 'expense' },
  { id: 'customer-payment', label: 'Customer payment', icon: 'wallet', color: '#60dec9', type: 'income' },
  { id: 'sales', label: 'Sales', icon: 'analytics', color: '#71c7ff', type: 'income' },
]
const allCategories = [...categories, ...incomeCategories, ...businessCategories]
const defaultCategories = (kind: string) => (kind === 'Business' ? businessCategories : [...categories, ...incomeCategories]).map((category) => ({ ...category }))
const starterTrackers: Tracker[] = [
  { id: 'personal', name: 'Personal', kind: 'Personal', color: '#60dec9', budget: 12000, categories: defaultCategories('Personal') },
  { id: 'business', name: 'My Business', kind: 'Business', color: '#b59cff', budget: 50000, categories: defaultCategories('Business') },
]
const trackerColors = ['#60dec9', '#b59cff', '#71c7ff', '#f4bd63', '#ff8fc3', '#ff746c']

const now = new Date()
const today = localDate(now)
const starterTransactions: Transaction[] = [{
  id: 'welcome-expense', amount: 681, categoryId: 'transport', note: 'Morning commute',
  date: new Date(new Date().setHours(8, 55, 0, 0)).toISOString(), payment: 'UPI', type: 'expense', trackerId: 'personal',
}]

function localDate(date: Date) {
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 10)
}

function money(value: number, decimals = false) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency', currency: 'INR', maximumFractionDigits: decimals ? 2 : 0, minimumFractionDigits: decimals ? 2 : 0,
  }).format(value)
}

function Icon({ name, size = 22 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, ReactNode> = {
    history: <><path d="M5 6h14M5 12h14M5 18h14" /><path d="M3 6h.01M3 12h.01M3 18h.01" /></>,
    plus: <><circle cx="12" cy="12" r="8" /><path d="M12 8v8M8 12h8" /></>,
    analytics: <><path d="M4 19V9M10 19V5M16 19v-7M22 19V3" /><path d="M2 19h22" /></>,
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
    { id: 'history', label: 'History', icon: 'history' },
    { id: 'add', label: 'Add entry', icon: 'plus' },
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

function HistoryView({ transactions, categoryOptions, trackerName, onDelete }: { transactions: Transaction[]; categoryOptions: Category[]; trackerName: string; onDelete: (id: string) => void }) {
  const [period, setPeriod] = useState<HistoryPeriod>('month')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [typeFilter, setTypeFilter] = useState<'all' | 'expense' | 'income'>('all')
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [exportOpen, setExportOpen] = useState(false)
  const [exportFrom, setExportFrom] = useState(() => `${today.slice(0, 8)}01`)
  const [exportTo, setExportTo] = useState(today)
  const filtered = transactions.filter((e) => inPeriod(e.date, period)).filter((e) => categoryFilter === 'all' || e.categoryId === categoryFilter).filter((e) => typeFilter === 'all' || e.type === typeFilter).sort((a, b) => +new Date(b.date) - +new Date(a.date))
  const income = filtered.filter((item) => item.type === 'income').reduce((sum, item) => sum + item.amount, 0)
  const spent = filtered.filter((item) => item.type === 'expense').reduce((sum, item) => sum + item.amount, 0)
  const exportTransactions = transactions.filter((transaction) => {
    const date = localDate(new Date(transaction.date))
    return (!exportFrom || date >= exportFrom) && (!exportTo || date <= exportTo)
  }).sort((a, b) => +new Date(a.date) - +new Date(b.date))
  const exportExcel = async () => {
    const XLSX = await import('xlsx')
    const rows = exportTransactions.map((transaction) => ({
      Date: new Date(transaction.date).toLocaleDateString('en-IN'),
      Time: new Date(transaction.date).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      Type: transaction.type === 'income' ? 'Credit' : 'Debit',
      Amount: transaction.amount,
      Category: categoryFor(transaction.categoryId, categoryOptions).label,
      Note: transaction.note,
      'Payment method': transaction.payment,
    }))
    const sheet = XLSX.utils.json_to_sheet(rows)
    sheet['!cols'] = [{ wch: 14 }, { wch: 12 }, { wch: 10 }, { wch: 14 }, { wch: 22 }, { wch: 34 }, { wch: 18 }]
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, sheet, 'Transactions')
    XLSX.writeFile(workbook, `${trackerName.replace(/[^a-z0-9]/gi, '-')}-${exportFrom}-to-${exportTo}.xlsx`)
  }
  return <section className="view">
    <header className="page-header"><div><p className="eyebrow">Your money</p><h1>Transactions</h1></div>
      <div className="header-actions"><button className={`export-toggle ${exportOpen ? 'active' : ''}`} onClick={() => setExportOpen(!exportOpen)}>Export Excel</button><button className={`icon-button ${filtersOpen ? 'active' : ''}`} aria-label="Filter transactions" onClick={() => setFiltersOpen(!filtersOpen)}><Icon name="filter" /></button></div>
    </header>
    <Segment value={period} onChange={setPeriod} options={[{ value: 'today', label: 'Today' }, { value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }, { value: 'all', label: 'All' }]} />
    {exportOpen && <div className="export-panel"><div><label>From<input type="date" value={exportFrom} max={exportTo} onChange={(event) => setExportFrom(event.target.value)} /></label><label>To<input type="date" value={exportTo} min={exportFrom} onChange={(event) => setExportTo(event.target.value)} /></label></div><button disabled={!exportTransactions.length || !exportFrom || !exportTo} onClick={exportExcel}>Download {exportTransactions.length} rows</button></div>}
    {filtersOpen && <><div className="type-filter"><button className={typeFilter === 'all' ? 'active' : ''} onClick={() => setTypeFilter('all')}>All</button><button className={typeFilter === 'income' ? 'active income' : ''} onClick={() => setTypeFilter('income')}>Credit</button><button className={typeFilter === 'expense' ? 'active expense' : ''} onClick={() => setTypeFilter('expense')}>Debit</button></div>
      <div className="filter-row"><button className={categoryFilter === 'all' ? 'active' : ''} onClick={() => setCategoryFilter('all')}>All categories</button>
      {categoryOptions.map((c) => <button key={c.id} className={categoryFilter === c.id ? 'active' : ''} onClick={() => setCategoryFilter(c.id)}>{c.label}</button>)}</div></>}
    <div className="section-title"><span>{period === 'today' ? 'Today' : 'Recent activity'}</span><strong>{filtered.length} entries</strong></div>
    <div className="expense-list">
      {filtered.length ? filtered.map((transaction) => {
        const category = categoryFor(transaction.categoryId, categoryOptions)
        return <article className="expense-row" key={transaction.id}>
          <span className="category-icon" style={{ '--category': category.color } as React.CSSProperties}><Icon name={category.icon} /></span>
          <div className="expense-copy"><strong>{category.label}</strong><span>{transaction.note || transaction.payment}</span></div>
          <div className={`expense-amount ${transaction.type}`}><strong>{transaction.type === 'income' ? '+' : '−'}{money(transaction.amount)}</strong><span>{new Date(transaction.date).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}</span></div>
          <button className="delete-button" aria-label={`Delete ${category.label} transaction`} onClick={() => onDelete(transaction.id)}>×</button>
        </article>
      }) : <div className="empty-state"><span><Icon name="history" size={28} /></span><h2>No transactions here</h2><p>Try another filter or add your first entry.</p></div>}
    </div>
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

function AnalyticsView({ transactions, tracker, setBudget }: { transactions: Transaction[]; tracker: Tracker; setBudget: (value: number) => void }) {
  const [period, setPeriod] = useState<Period>('month')
  const debitCategories = tracker.categories.filter((category) => category.type === 'expense')
  const [chartCategory, setChartCategory] = useState('all')
  const filtered = transactions.filter((e) => inPeriod(e.date, period))
  const expenses = filtered.filter((item) => item.type === 'expense')
  const income = filtered.filter((item) => item.type === 'income').reduce((sum, item) => sum + item.amount, 0)
  const total = expenses.reduce((sum, item) => sum + item.amount, 0)
  const breakdown = debitCategories.map((category) => ({ ...category, amount: expenses.filter((e) => e.categoryId === category.id).reduce((sum, item) => sum + item.amount, 0) })).filter((c) => c.amount > 0).sort((a, b) => b.amount - a.amount)
  const budgetLeft = Math.max(0, tracker.budget - total)
  const used = tracker.budget ? Math.min(100, Math.round(total / tracker.budget * 100)) : 0
  const selectedCategory = breakdown.find((category) => category.id === chartCategory)
  const chartTotal = selectedCategory?.amount ?? total
  const pieGradient = (() => {
    if (!total) return 'conic-gradient(#252a2f 0deg 360deg)'
    let cursor = 0
    const segments = breakdown.map((category) => {
      const start = cursor
      cursor += category.amount / total * 360
      const color = chartCategory === 'all' || chartCategory === category.id ? category.color : '#252a2f'
      return `${color} ${start}deg ${Math.max(start, cursor - 1.5)}deg, #090b0d ${Math.max(start, cursor - 1.5)}deg ${cursor}deg`
    })
    return `conic-gradient(from -28deg, ${segments.join(', ')})`
  })()
  return <section className="view">
    <header className="page-header"><div><p className="eyebrow">Overview</p><h1>Spending</h1></div></header>
    <Segment value={period} onChange={setPeriod} options={[{ value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }, { value: 'year', label: 'Year' }]} />
    <div className="metric-grid three"><article><span>Credit</span><strong className="income">{money(income)}</strong></article><article><span>Debit</span><strong>{money(total)}</strong></article><article><span>Net cashflow</span><strong className={income - total >= 0 ? 'income' : ''}>{money(income - total)}</strong></article></div>
    <div className="budget-card"><div><span>{tracker.name} monthly budget</span><label>₹<input type="number" min="0" value={tracker.budget} onChange={(e) => setBudget(Number(e.target.value))} aria-label="Monthly budget" /></label></div>
      <div className="progress"><span style={{ width: `${used}%` }} /></div><p>{used}% used · {money(budgetLeft)} remaining</p></div>
    <div className="trend-card">
      <div className="card-heading"><div><span>Debit distribution</span><strong>{selectedCategory?.label ?? 'All categories'}</strong></div><span>{money(chartTotal)}</span></div>
      <div className="pie-layout">
        <button className="donut-chart" style={{ background: pieGradient }} onClick={() => setChartCategory('all')} aria-label="Show all debit categories">
          <span><small>{selectedCategory ? `${Math.round(selectedCategory.amount / Math.max(total, 1) * 100)}%` : 'Total'}</small><strong>{money(chartTotal)}</strong><em>{period}</em></span>
        </button>
        <div className="pie-legend">
          <button className={chartCategory === 'all' ? 'active' : ''} onClick={() => setChartCategory('all')}><i style={{ background: 'linear-gradient(135deg, #ff746c, #b59cff, #60dec9)' }} /><span><strong>All categories</strong><small>{money(total)}</small></span></button>
          {breakdown.map((category) => <button key={category.id} className={chartCategory === category.id ? 'active' : ''} onClick={() => setChartCategory(category.id)}><i style={{ background: category.color }} /><span><strong>{category.label}</strong><small>{Math.round(category.amount / Math.max(total, 1) * 100)}% · {money(category.amount)}</small></span></button>)}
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
  const [tab, setTab] = useState<Tab>('history')
  const [trackers, setTrackers] = useState<Tracker[]>(() => {
    try {
      const saved = localStorage.getItem('pennywise-trackers')
      if (!saved) return starterTrackers
      return JSON.parse(saved).map((tracker: Omit<Tracker, 'categories'> & { categories?: Category[] }) => ({
        ...tracker,
        categories: tracker.categories?.length ? tracker.categories : defaultCategories(tracker.kind),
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
  const content = useMemo(() => {
    if (tab === 'add') return <AddView tracker={activeTracker} onSave={(transaction) => { setTransactions((items) => [transaction, ...items]); setTab('history') }} onCategoriesChange={(categories) => setTrackers((items) => items.map((item) => item.id === activeTracker.id ? { ...item, categories } : item))} />
    if (tab === 'analytics') return <AnalyticsView transactions={activeTransactions} tracker={activeTracker} setBudget={(budget) => setTrackers((items) => items.map((item) => item.id === activeTracker.id ? { ...item, budget } : item))} />
    return <HistoryView transactions={activeTransactions} categoryOptions={activeTracker.categories} trackerName={activeTracker.name} onDelete={(id) => setTransactions((items) => items.filter((transaction) => transaction.id !== id))} />
  }, [tab, transactions, activeTracker, activeTransactions])
  const createTracker = (tracker: Tracker) => {
    setTrackers((items) => [...items, tracker])
    setActiveTrackerId(tracker.id)
    setDialogOpen(false)
    setTab('history')
  }
  return <main className="app-shell">
    <AppNav tab={tab} setTab={setTab} />
    <div className="content-shell"><WorkspaceBar trackers={trackers} activeId={activeTracker.id} onSelect={setActiveTrackerId} onAdd={() => setDialogOpen(true)} />{content}</div>
    {dialogOpen && <NewTrackerDialog onClose={() => setDialogOpen(false)} onCreate={createTracker} />}
  </main>
}
