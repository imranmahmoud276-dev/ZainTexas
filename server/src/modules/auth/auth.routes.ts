import { Router } from 'express'
import { requireAuth } from '../../shared/middleware/auth'
import * as controller from './auth.controller'

const authRouter = Router()

authRouter.get('/setup-status', controller.setupStatus)
authRouter.post('/setup-owner', controller.setupOwner)
authRouter.post('/register', controller.register)
authRouter.post('/login', controller.login)
authRouter.get('/me', requireAuth, controller.me)
authRouter.post('/logout', requireAuth, controller.logout)

export default authRouter
