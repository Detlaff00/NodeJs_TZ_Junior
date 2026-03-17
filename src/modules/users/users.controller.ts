import { Request, Response } from 'express';

import { UsersService } from './users.service';

const usersService = new UsersService();

export class UsersController {
  async getById(req: Request, res: Response) {
    const id = res.locals.validated?.params?.id ?? req.params.id;
    const user = await usersService.getById(id);
    res.status(200).json(user);
  }

  async list(req: Request, res: Response) {
    const query =
      (res.locals.validated?.query as { page?: number; limit?: number } | undefined) ??
      (req.query as unknown as { page?: number; limit?: number });
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const result = await usersService.list(page, limit);
    res.status(200).json(result);
  }

  async block(req: Request, res: Response) {
    const id = res.locals.validated?.params?.id ?? req.params.id;
    const result = await usersService.blockUser(id);
    res.status(200).json(result);
  }

  async unblock(req: Request, res: Response) {
    const id = res.locals.validated?.params?.id ?? req.params.id;
    const result = await usersService.unblockUser(id);
    res.status(200).json(result);
  }
}
