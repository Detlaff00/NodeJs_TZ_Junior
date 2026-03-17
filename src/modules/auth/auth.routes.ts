import { Router } from 'express';

import { validate } from '../../middlewares/validate';
import { asyncHandler } from '../../utils/asyncHandler';
import { loginSchema, logoutSchema, refreshSchema, registerSchema } from '../../validators/auth';

import { AuthController } from './auth.controller';

const router = Router();
const controller = new AuthController();

router.post('/register', validate(registerSchema), asyncHandler(controller.register.bind(controller)));
router.post('/login', validate(loginSchema), asyncHandler(controller.login.bind(controller)));
router.post('/refresh', validate(refreshSchema), asyncHandler(controller.refresh.bind(controller)));
router.post('/logout', validate(logoutSchema), asyncHandler(controller.logout.bind(controller)));

export default router;
