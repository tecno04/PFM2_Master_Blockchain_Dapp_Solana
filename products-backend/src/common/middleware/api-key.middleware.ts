import {
  Injectable,
  NestMiddleware,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class ApiKeyMiddleware implements NestMiddleware {
  constructor(private readonly config: ConfigService) {}

  use(req: Request, _res: Response, next: NextFunction) {
    const apiKey = req.headers['x-api-key'];
    const wallet = req.body?.adminWallet as string | undefined;

    const expectedApiKey = this.config.getOrThrow<string>('API_KEY');
    const expectedWallet = this.config.getOrThrow<string>('ADMIN_WALLET');

    if (!apiKey || apiKey !== expectedApiKey) {
      throw new UnauthorizedException('Invalid or missing x-api-key');
    }

    if (!wallet || wallet !== expectedWallet) {
      throw new UnauthorizedException(
        'Invalid or missing wallet — must match the program authority',
      );
    }

    next();
  }
}
