import { Router } from 'express';

import { auth, requireActiveUser, requireRole, selfOrAdmin } from '../../middlewares/auth';
import { validate } from '../../middlewares/validate';
import { asyncHandler } from '../../utils/asyncHandler';
import { listUsersSchema, userIdParamSchema } from '../../validators/users';

import { UsersController } from './users.controller';

const router = Router();
const controller = new UsersController();

router.get(
  '/:id',
  auth,
  requireActiveUser,
  validate(userIdParamSchema),
  selfOrAdmin('id'),
  asyncHandler(controller.getById.bind(controller))
);

router.get(
  '/',
  auth,
  requireActiveUser,
  requireRole('ADMIN'),
  validate(listUsersSchema),
  asyncHandler(controller.list.bind(controller))
);

router.patch(
  '/:id/block',
  auth,
  requireActiveUser,
  validate(userIdParamSchema),
  selfOrAdmin('id'),
  asyncHandler(controller.block.bind(controller))
);

router.patch(
  '/:id/unblock',
  auth,
  requireActiveUser,
  requireRole('ADMIN'),
  validate(userIdParamSchema),
  asyncHandler(controller.unblock.bind(controller))
);

export default router;
