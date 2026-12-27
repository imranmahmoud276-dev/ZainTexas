import { useState } from 'react'
import { plainButton } from '../../products/styles'
import { formatDay, formatTime } from '../dates'
import { santimToBirr } from '../money'
import { useExpenseText } from '../text'
import type { Expense } from '../types/expense.types'
import HistoryPanel from './HistoryPanel'
import VoidPanel from './VoidPanel'

interface Props {
  /** Newest day first, as the server sends them. */
  expenses: Expense[]
  /** Owner only: correct, cancel, and see what changed. */
  canManage: boolean
  onCorrect: (expense: Expense) => void
  onVoid: (expense: Expense, reason: string) => Promise<void>
}

function groupByDay(expenses: Expense[]): [string, Expense[]][] {
  const days = new Map<string, Expense[]>()
  for (const expense of expenses) {
    const day = days.get(expense.date)
    if (day) day.push(expense)
    else days.set(expense.date, [expense])
  }
  return [...days]
}

export default function ExpenseList({ expenses, canManage, onCorrect, onVoid }: Props) {
  const { t, lang } = useExpenseText()
  /** One expense at a time has its cancel question or its changes open. */
  const [open, setOpen] = useState<{ id: string; panel: 'void' | 'history' } | null>(null)

  return (
    <div className="space-y-5">
      {groupByDay(expenses).map(([date, list]) => (
        <section key={date}>
          <h2 className="mb-2 text-sm font-semibold text-[#4a2c1d]">{formatDay(date, lang)}</h2>
          <ul className="grid items-start gap-3 md:grid-cols-2">
            {list.map((expense) => {
              const panel = open?.id === expense.id ? open.panel : null
              const voided = expense.status === 'VOIDED'

              return (
                <li key={expense.id} className="rounded-2xl border border-[#e3d2b4] bg-[#fffaf0] p-4">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className={`min-w-0 text-lg font-bold break-words ${voided ? 'line-through' : ''}`}>
                      {expense.description}
                    </h3>
                    <p className={`shrink-0 text-lg font-bold tabular-nums ${voided ? 'line-through' : ''}`}>
                      {santimToBirr(expense.amountSantim)} <span className="text-sm font-medium">{t.birr}</span>
                    </p>
                  </div>

                  <div className="mt-2 flex flex-wrap gap-2 text-xs font-semibold">
                    {voided && <span className="rounded-full bg-red-100 px-2.5 py-1 text-red-800">{t.cancelled}</span>}
                    <span className="rounded-full bg-[#eadcc3] px-2.5 py-1 text-[#4a2c1d]">
                      {t.categories[expense.category]}
                    </span>
                    <span className="rounded-full bg-[#eadcc3] px-2.5 py-1 text-[#4a2c1d]">
                      {t.methods[expense.paymentMethod]}
                    </span>
                    {expense.corrected && (
                      <span className="rounded-full bg-amber-100 px-2.5 py-1 text-amber-800">{t.corrected}</span>
                    )}
                  </div>

                  <p className="mt-2 text-sm break-words text-[#4a2c1d]">{t.recordedBy(expense.recordedBy)}</p>
                  {voided && expense.voidedAt && (
                    <p className="mt-1 text-sm break-words text-[#4a2c1d]">
                      {t.cancelledBy(expense.voidedBy ?? '', formatTime(expense.voidedAt, lang))}: {expense.voidReason}
                    </p>
                  )}

                  {panel === 'void' && (
                    <VoidPanel
                      onVoid={async (reason) => {
                        await onVoid(expense, reason)
                        setOpen(null)
                      }}
                      onClose={() => setOpen(null)}
                    />
                  )}
                  {panel === 'history' && <HistoryPanel expenseId={expense.id} />}

                  {canManage && panel !== 'void' && (expense.corrected || !voided) && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {expense.corrected && (
                        <button
                          type="button"
                          onClick={() => setOpen(panel ? null : { id: expense.id, panel: 'history' })}
                          className={`${plainButton} flex-1`}
                        >
                          {panel ? t.hideHistory : t.history}
                        </button>
                      )}
                      {!voided && (
                        <>
                          <button type="button" onClick={() => onCorrect(expense)} className={`${plainButton} flex-1`}>
                            {t.correct}
                          </button>
                          <button
                            type="button"
                            onClick={() => setOpen({ id: expense.id, panel: 'void' })}
                            className={`${plainButton} flex-1`}
                          >
                            {t.void}
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </div>
  )
}
