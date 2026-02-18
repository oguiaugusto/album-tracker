import z from 'zod';
import bcrypt from 'bcrypt';
import rescue from 'express-rescue';
import { Request, Response, Router } from 'express';
import AuthRepository from './AuthRepository';
import RequestError from '../../shared/RequestError';
import { StatusCodes } from 'http-status-codes';

class AuthController {
  constructor(
    private repo: AuthRepository,
  ) {
    this.repo = repo;
  }

  public router() {
    const router = Router();

    router.post('/register', rescue(this.register));

    return router;
  }

  private get schema() {
    return {
      register: z.object({
        name: z.string().nonempty().max(50),
        email: z.email(),
        password: z.string().min(8).max(100),
      }),
    };
  }

  private register = async (req: Request, res: Response) => {
    const x = this.schema.register.parse(req.body);

    const exEmail = await this.repo.findUserByEmail(x.email);
    if (exEmail) {
      throw new RequestError(
        StatusCodes.CONFLICT,
        'Email is already registered',
      );
    }

    const salt = await bcrypt.genSalt(11);
    const password = await bcrypt.hash(x.password, salt);

    await this.repo.createUser({ ...x, password });
    res.status(StatusCodes.CREATED).send();
  };
}

export default AuthController;
