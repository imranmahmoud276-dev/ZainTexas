import { santimToBirr } from '../money'
import { useExpenseText } from '../text'
import type { Expense, ExpenseCategory } from '../types/expense.types'

/** Total for the expenses on screen, and how much went to each category. Cancelled ones don't count. */
export default function ExpenseSummary({ expenses }: { expenses: Expense[] }) {
  const { t } = useExpenseText()
  const counted = expenses.filter((e) => e.status === 'COMPLETED')
  const total = counted.reduce((sum, e) => sum + e.amountSantim, 0)
  const cancelled = expenses.length - counted.length

  const byCategory = new Map<ExpenseCategory, number>()
  for (const e of counted) byCategory.set(e.category, (byCategory.get(e.category) ?? 0) + e.amountSantim)
  const rows = [...byCategory].sort((a, b) => b[1] - a[1])

  return (
    <section className="rounded-2xl border border-[#e3d2b4] bg-[#fffaf0] p-4">
      <p className="text-sm font-medium text-[#4a2c1d]">{t.total}</p>
      <p className="text-3xl font-bold tabular-nums">
        {santimToBirr(total)} <span className="text-base font-medium">{t.birr}</span>
      </p>
      <p className="text-sm text-[#4a2c1d]">
        {t.count(counted.length)}
        {cancelled > 0 && ` · ${t.cancelledCount(cancelled)}`}
      </p>

      {rows.length > 1 && (
        <ul className="mt-3 space-y-2 border-t border-[#e3d2b4] pt-3 text-sm">
          {rows.map(([category, santim]) => (
            <li key={category}>
              <div className="flex justify-between gap-3">
                <span>{t.categories[category]}</span>
                <span className="font-semibold tabular-nums">
                  {santimToBirr(santim)} {t.birr}
                </span>
              </div>
              <div className="mt-1 h-1.5 rounded-full bg-[#eadcc3]" aria-hidden="true">
                <div className="h-full min-w-1.5 rounded-full bg-[#8c5a2b]" style={{ width: `${(santim / total) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
