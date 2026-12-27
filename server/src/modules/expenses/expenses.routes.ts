import { Router, type RequestHandler } from 'express'
import { requireAuth, requireRole } from '../../shared'
import * as controller from './expenses.controller'

/**
 * Mount in server.ts (owned by Imran):  app.use('/api/expenses', expensesRouter)
 *
 * Access levels:
 * - Any signed-in user: GET / (?from=&to=&category=) and POST /.
 *                       Employees get back only their own expenses.
 * - OWNER only:         PATCH /:id (correct or void), GET /:id/history.
 */
const expensesRouter = Router()
const ownerOnly: RequestHandler[] = [requireAuth, requireRole('OWNER')]

expensesRouter.get('/', requireAuth, controller.list)
expensesRouter.post('/', requireAuth, controller.create)

expensesRouter.patch('/:id', ...ownerOnly, controller.update)
expensesRouter.get('/:id/history', ...ownerOnly, controller.history)

export default expensesRouter
