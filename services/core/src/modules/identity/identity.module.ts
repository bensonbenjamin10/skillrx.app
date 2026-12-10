import { Global, Module } from '@nestjs/common';
import { AdminDoctorsController } from './http/admin-doctors.controller';
import { AdminGuard } from './http/admin.guard';
import { AuthController } from './http/auth.controller';
import { AuthGuard } from './http/auth.guard';
import { MeController } from './http/me.controller';
import { ACCOUNTS } from './repository/accounts';
import { DrizzleAccounts } from './repository/accounts.repository';
import { SESSIONS } from './repository/sessions';
import { DrizzleSessions } from './repository/sessions.repository';
import { DirectoryService } from './service/directory.service';
import { RolesService } from './service/roles.service';
import { SignInService } from './service/sign-in.service';
import { TokenService } from './service/tokens';

/**
 * Global so any context can guard a route with AuthGuard or AdminGuard. The VERIFICATION port is provided by the composition
 * root (app.module), which picks Twilio or the dev sender from the env.
 */
@Global()
@Module({
  controllers: [AuthController, MeController, AdminDoctorsController],
  providers: [
    SignInService,
    TokenService,
    AuthGuard,
    AdminGuard,
    RolesService,
    DirectoryService,
    { provide: ACCOUNTS, useClass: DrizzleAccounts },
    { provide: SESSIONS, useClass: DrizzleSessions },
  ],
  exports: [TokenService, AuthGuard, AdminGuard, RolesService, DirectoryService],
})
export class IdentityModule {}
