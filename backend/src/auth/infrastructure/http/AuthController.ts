import { Context } from 'hono';
import { setCookie, getCookie, deleteCookie } from 'hono/cookie';
import { RequestLoginUseCase } from '../../application/RequestLoginUseCase';
import { VerifyOTPUseCase } from '../../application/VerifyOTPUseCase';
import { RefreshTokenUseCase } from '../../application/RefreshTokenUseCase';
import { LogoutUseCase } from '../../application/LogoutUseCase';
import { Logger } from '../../../shared/application/ports/Logger';
import { handleError } from '../../../shared/infrastructure/http/handleError';

const refreshTokenCookieName = 'refreshToken';
const sevenDaysInSeconds = 7 * 24 * 60 * 60;

export class AuthController {
  constructor(
    private requestLoginUseCase: RequestLoginUseCase,
    private verifyOTPUseCase: VerifyOTPUseCase,
    private refreshTokenUseCase: RefreshTokenUseCase,
    private logoutUseCase: LogoutUseCase,
    private logger: Logger
  ) {}

  async login(context: Context): Promise<Response> {
    try {
      const { email } = await context.req.json();
      if (!email || typeof email !== 'string') {
        return context.json({ error: 'email is required' }, 400);
      }
      await this.requestLoginUseCase.execute(email);
      return context.json({ message: 'OTP sent to email' }, 200);
    } catch (error) {
      return handleError(error, context, this.logger, 'Auth');
    }
  }

  async verify(context: Context): Promise<Response> {
    try {
      const { email, code } = await context.req.json();
      if (!email || typeof email !== 'string') {
        return context.json({ error: 'email is required' }, 400);
      }
      if (!code || typeof code !== 'string') {
        return context.json({ error: 'code is required' }, 400);
      }
      const result = await this.verifyOTPUseCase.execute(email, code);
      this.setRefreshTokenCookie(context, result.refreshToken);
      return context.json({ accessToken: result.accessToken, user: result.user }, 200);
    } catch (error) {
      return handleError(error, context, this.logger, 'Auth');
    }
  }

  async refresh(context: Context): Promise<Response> {
    try {
      const refreshToken = getCookie(context, refreshTokenCookieName);
      if (!refreshToken || typeof refreshToken !== 'string') {
        return context.json({ error: 'refreshToken is required' }, 400);
      }
      const result = await this.refreshTokenUseCase.execute(refreshToken);
      this.setRefreshTokenCookie(context, result.refreshToken);
      return context.json({ accessToken: result.accessToken }, 200);
    } catch (error) {
      return handleError(error, context, this.logger, 'Auth');
    }
  }

  async logout(context: Context): Promise<Response> {
    try {
      const userId = context.get('userId');
      await this.logoutUseCase.execute(userId);
      this.clearRefreshTokenCookie(context);
      return context.json({ message: 'Logged out successfully' }, 200);
    } catch (error) {
      return handleError(error, context, this.logger, 'Auth');
    }
  }

  private setRefreshTokenCookie(context: Context, token: string): void {
    setCookie(context, refreshTokenCookieName, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV !== 'test',
      sameSite: 'Strict',
      path: '/auth',
      maxAge: sevenDaysInSeconds,
    });
  }

  private clearRefreshTokenCookie(context: Context): void {
    deleteCookie(context, refreshTokenCookieName, { path: '/auth' });
  }
}
