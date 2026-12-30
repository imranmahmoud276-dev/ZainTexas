import { useEffect, useState } from 'react'
import { useAuth } from '../../auth'
import { errorBox, input, primaryButton } from '../../products/styles'
import { correctExpense, createExpense, fetchExpenses, voidExpense } from '../api/expensesApi'
import ExpenseForm from '../components/ExpenseForm'
import ExpenseList from '../components/ExpenseList'
import ExpenseSummary from '../components/ExpenseSummary'
import { monthRange, today } from '../dates'
import { santimToBirr } from '../money'
import { useExpenseText } from '../text'
import type { Expense, ExpenseCategory, ExpenseDetails } from '../types/expense.types'

/**
 * Lives at /app/expenses for both roles; Imran adds the route in App.tsx.
 * Who can see and change what is decided on the server, not here.
 */
type Mode = { kind: 'list' } | { kind: 'add'; id: string } | { kind: 'correct'; expense: Expense }
type Period = 'TODAY' | 'THIS_MONTH' | 'LAST_MONTH' | 'ALL' | 'CUSTOM'

/** crypto.randomUUID needs https, and phones open a test server over plain http. */
function newId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  bytes[6] = (bytes[6] & 0x0f) | 0x40
  bytes[8] = (bytes[8] & 0x3f) | 0x80
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
  return hex.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5')
}

function rangeOf(period: Period, custom: { from: string; to: string }): { from?: string; to?: string } {
  switch (period) {
    case 'TODAY':
      return { from: today(), to: today() }
    case 'THIS_MONTH':
      return monthRange(0)
    case 'LAST_MONTH':
      return monthRange(-1)
    case 'ALL':
      return {}
    case 'CUSTOM':
      return { from: custom.from || undefined, to: custom.to || undefined }
  }
}

export default function ExpensesPage() {
  const { t } = useExpenseText()
  const { user } = useAuth()
  const isOwner = user?.role === 'OWNER'

  const [mode, setMode] = useState<Mode>({ kind: 'list' })
  const [saved, setSaved] = useState<Expense | null>(null)
  const [period, setPeriod] = useState<Period>('THIS_MONTH')
  const [custom, setCustom] = useState(() => ({ from: monthRange(0).from, to: today() }))
  const [category, setCategory] = useState<ExpenseCategory | ''>('')
  /** Goes up to load the list again after a change. */
  const [version, setVersion] = useState(0)

  const { from, to } = rangeOf(period, custom)
  const datesWrong = Boolean(from && to && from > to)

  /** The last answer, and which question it was for: anything else on screen is still loading. */
  const request = [from, to, category, version].join('|')
  const [loaded, setLoaded] = useState<{ request: string; expenses: Expense[] | 'failed' } | null>(null)
  const result = loaded?.request === request ? loaded.expenses : 'loading'

  useEffect(() => {
    if (datesWrong) return
    let cancelled = false
    fetchExpenses({ from, to, category: category || undefined })
      .then((expenses) => !cancelled && setLoaded({ request, expenses }))
      .catch(() => !cancelled && setLoaded({ request, expenses: 'failed' }))
    return () => {
      cancelled = true
    }
  }, [from, to, category, datesWrong, request])

  function reload() {
    setVersion((v) => v + 1)
  }

  function openForm(next: Mode) {
    setSaved(null)
    setMode(next)
  }

  function backToList() {
    setMode({ kind: 'list' })
    reload()
  }

  async function handleSave(changes: Partial<ExpenseDetails>, reason: string) {
    if (mode.kind === 'correct') {
      setSaved(await correctExpense(mode.expense.id, changes, reason))
    } else if (mode.kind === 'add') {
      setSaved(await createExpense(mode.id, changes as ExpenseDetails))
    }
    backToList()
  }

  async function handleVoid(expense: Expense, reason: string) {
    const updated = await voidExpense(expense.id, reason)
    setSaved(null)
    setLoaded((l) => {
      if (!l || l.expenses === 'failed') return l
      return { ...l, expenses: l.expenses.map((e) => (e.id === updated.id ? updated : e)) }
    })
  }

  if (mode.kind !== 'list') {
    return (
      <ExpenseForm
        expense={mode.kind === 'correct' ? mode.expense : undefined}
        onSave={handleSave}
        onBack={backToList}
      />
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{t.title}</h1>
        <button type="button" onClick={() => openForm({ kind: 'add', id: newId() })} className={primaryButton}>
          {t.add}
        </button>
      </div>
      {!isOwner && <p className="text-sm text-[#4a2c1d]">{t.onlyYours}</p>}

      {saved && (
        <p role="status" className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm break-words text-green-800">
          {t.saved(`${saved.description}, ${santimToBirr(saved.amountSantim)} ${t.birr}`)}
        </p>
      )}

      <div className="grid grid-cols-2 gap-3">
        <select
          value={period}
          onChange={(e) => setPeriod(e.target.value as Period)}
          aria-label={t.period}
          className={input}
        >
          {Object.entries(t.periods).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as ExpenseCategory | '')}
          aria-label={t.category}
          className={input}
        >
          <option value="">{t.allCategories}</option>
          {Object.entries(t.categories).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        {period === 'CUSTOM' &&
          (['from', 'to'] as const).map((key) => (
            <label key={key} className="flex min-w-0 flex-col gap-1 text-sm font-medium text-[#4a2c1d]">
              {t[key]}
              <input
                type="date"
                value={custom[key]}
                onChange={(e) => setCustom((c) => ({ ...c, [key]: e.target.value }))}
                className={input}
              />
            </label>
          ))}
      </div>

      {datesWrong ? (
        <p role="alert" className={errorBox}>
          {t.datesWrong}
        </p>
      ) : (
        <>
          {result === 'loading' && <p className="text-sm text-[#4a2c1d]">{t.loading}</p>}
          {result === 'failed' && (
            <p role="alert" className={errorBox}>
              {t.loadFailed}{' '}
              <button type="button" onClick={reload} className="font-semibold underline">
                {t.retry}
              </button>
            </p>
          )}
          {Array.isArray(result) &&
            (result.length === 0 ? (
              <p className="py-8 text-center text-[#4a2c1d]">{category ? t.emptyCategory : t.empty}</p>
            ) : (
              <>
                <ExpenseSummary expenses={result} />
                <ExpenseList
                  expenses={result}
                  canManage={isOwner}
                  onCorrect={(expense) => openForm({ kind: 'correct', expense })}
                  onVoid={handleVoid}
                />
              </>
            ))}
        </>
      )}
    </div>
  )
}
