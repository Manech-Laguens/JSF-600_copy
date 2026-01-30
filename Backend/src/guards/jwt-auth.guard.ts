import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
// utilise jwt pour proteger les routes
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}