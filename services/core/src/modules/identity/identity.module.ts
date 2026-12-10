import { Global, Module } from '@nestjs/common';
import { AuthController } from './http/auth.controller';
import { AuthGuard } from './http/auth.guard';
import { MeController } from './http/me.controller';
import { ACCOUNTS } from './repository/accounts';
import { DrizzleAccounts } from './repository/accounts.repository';
import { SESSIONS } from './repository/sessions';
import { DrizzleSessions } from './repository/sessions.repository';
import { SignInService } from './service/sign-in.service';
import { TokenService } from './service/tokens';

/**
 * Global so any context can guard a route with AuthGuard. The VERIFICATION port is provided by the composition
 * root (app.module), which picks Twilio or the dev sender from the env.
 */
@Global()
@Module({
  controllers: [AuthController, MeController],
  providers: [
    SignInService,
    TokenService,
    AuthGuard,
    { provide: ACCOUNTS, useClass: DrizzleAccounts },
    { provide: SESSIONS, useClass: DrizzleSessions },
  ],
  exports: [TokenService, AuthGuard],
})
export class IdentityModule {}
