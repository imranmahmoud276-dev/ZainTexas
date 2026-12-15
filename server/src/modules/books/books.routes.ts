import { Router, type RequestHandler } from 'express'
import * as controller from './books.controller'

/**
 * Mount in server.ts (owned by Imran):  app.use('/api/books', booksRouter)
 *
 * Access levels:
 * - PUBLIC (no login): GET /, GET /categories, GET /:id. Active books only.
 * - OWNER only:        GET /admin (includes hidden books), POST /, PATCH /:id.
 *
 * TODO when Imran adds server/src/shared/middleware/auth.ts:
 *   import { requireAuth, requireRole } from '../../shared/middleware/auth'
 *   and replace ownerOnly below with: [requireAuth, requireRole('OWNER')]
 * Do NOT put requireAuth on the whole router, or the public routes break.
 */
const booksRouter = Router()
const ownerOnly: RequestHandler[] = [] // TODO: [requireAuth, requireRole('OWNER')]

// Public. Fixed paths go above '/:id', or '/:id' swallows them.
booksRouter.get('/', controller.list)
booksRouter.get('/categories', controller.listCategories)

// Owner only.
booksRouter.get('/admin', ...ownerOnly, controller.listAdmin)
booksRouter.post('/', ...ownerOnly, controller.create)
booksRouter.patch('/:id', ...ownerOnly, controller.update)

// Public, last because ':id' matches any single word.
booksRouter.get('/:id', controller.getOne)

export default booksRouter
