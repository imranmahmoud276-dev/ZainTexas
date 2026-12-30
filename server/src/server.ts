import 'dotenv/config'
import express, { type NextFunction, type Request, type Response } from 'express'
import cors from 'cors'
import { authRouter } from './modules/auth'
import { booksRouter } from './modules/books'
import { expensesRouter } from './modules/expenses'
import { productsRouter } from './modules/products'
import { eventsRouter, promotionsRouter } from './modules/public'
import { usersRouter } from './modules/users'

const app = express()

app.use(cors())
app.use(express.json())

app.get('/api/health', (_req, res) => {
  res.json({ ok: true })
})

app.use('/api/auth', authRouter)
app.use('/api/users', usersRouter)
app.use('/api/books', booksRouter)
app.use('/api/products', productsRouter)
app.use('/api/expenses', expensesRouter)
app.use('/api/events', eventsRouter)
app.use('/api/promotions', promotionsRouter)

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err)
  res.status(500).json({ error: 'Internal server error' })
})

const PORT = process.env.PORT || 5000
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})

