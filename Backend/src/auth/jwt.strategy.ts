import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { Request } from 'express';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        ExtractJwt.fromAuthHeaderAsBearerToken(),
        (request: Request) => {
          const token = request?.cookies?.jwt;
          return token;
        },
      ]),
      ignoreExpiration: false,
      secretOrKey: 'ceciestlesecret', // il faut changer c'est vraiment TRÈS grave
    });
  }

  async validate(payload: any) {
    return {
      userId: payload.userId,
      email: payload.email,
    };
  }
}
