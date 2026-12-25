import { Router } from 'express'
import { requireAuth, requireRole } from '../../shared/middleware/auth'
import * as controller from './users.controller'

const usersRouter = Router()

usersRouter.use(requireAuth, requireRole('OWNER'))
usersRouter.get('/', controller.list)
usersRouter.patch('/:id/status', controller.updateStatus)
usersRouter.patch('/:id/password', controller.resetPassword)

export default usersRouter
