import { Router } from 'express'
import * as controller from './public.controller'

export const eventsRouter = Router()
eventsRouter.get('/', controller.listEvents)
eventsRouter.get('/:slugOrId', controller.getEvent)

export const promotionsRouter = Router()
promotionsRouter.get('/active', controller.listPromotions)
