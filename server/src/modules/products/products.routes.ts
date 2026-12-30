import { Router, type RequestHandler } from 'express'
import { requireAuth, requireRole } from '../../shared'
import * as controller from './products.controller'

/**
 * Mount in server.ts (owned by Imran):  app.use('/api/products', productsRouter)
 *
 * Access levels:
 * - Any signed-in user: GET /. Active products only, for the POS.
 * - OWNER only:         GET /admin (includes hidden products), POST /, PATCH /:id,
 *                       GET /:id/price-history.
 */
const productsRouter = Router()
const ownerOnly: RequestHandler[] = [requireAuth, requireRole('OWNER')]

productsRouter.get('/', requireAuth, controller.list)

productsRouter.get('/admin', ...ownerOnly, controller.listAdmin)
productsRouter.post('/', ...ownerOnly, controller.create)
productsRouter.patch('/:id', ...ownerOnly, controller.update)
productsRouter.get('/:id/price-history', ...ownerOnly, controller.priceHistory)

export default productsRouter
