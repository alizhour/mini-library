import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { dummyUsers } from '../dummy-data/users';

const ACCESS_TOKEN_EXPIRY = '10s';
const REFRESH_TOKEN_EXPIRY = '7d';

export interface JwtPayload {
  sub: string;
  email: string;
  type: 'access' | 'refresh';
  role?: string;
}

@Injectable()
export class AuthService {
  constructor(private readonly jwtService: JwtService) {}

  async validateUser(email: string, password: string) {
    const user = dummyUsers.find(
      (u) => u.email.toLowerCase() === email.toLowerCase(),
    );
    if (!user) return null;
    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) return null;
    return { id: user.id, email: user.email, role: user.role };
  }

  async login(email: string, password: string) {
    const user = await this.validateUser(email, password);
    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }
    const payload: Omit<JwtPayload, 'type'> = {
      sub: user.id,
      email: user.email,
      role: user.role ?? 'user',
    };
    const accessToken = this.jwtService.sign(
      { ...payload, type: 'access' },
      { expiresIn: ACCESS_TOKEN_EXPIRY },
    );
    const refreshToken = this.jwtService.sign(
      { ...payload, type: 'refresh' },
      { expiresIn: REFRESH_TOKEN_EXPIRY },
    );
    return {
      accessToken,
      refreshToken,
      expiresIn: 900, // 15 min in seconds
      user: { id: user.id, email: user.email, role: user.role },
    };
  }

  refresh(refreshToken: string) {
    if (!refreshToken) {
      throw new BadRequestException('refreshToken is required');
    }
    let payload: JwtPayload;
    try {
      payload = this.jwtService.verify<JwtPayload>(refreshToken);
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }
    if (payload.type !== 'refresh') {
      throw new UnauthorizedException('Invalid refresh token');
    }
    const accessToken = this.jwtService.sign(
      {
        sub: payload.sub,
        email: payload.email,
        type: 'access',
        role: payload.role ?? 'user',
      },
      { expiresIn: ACCESS_TOKEN_EXPIRY },
    );
    return {
      accessToken,
      expiresIn: 900,
    };
  }
}
