// The identity context's public entry. Other contexts import only from here.
export { IdentityModule } from './identity.module';
export { AuthGuard, CurrentDoctor } from './http/auth.guard';
export { AdminGuard } from './http/admin.guard';
export { DirectoryService } from './service/directory.service';
// Account deletion (R1-43): the admin connector lists and starts deletions; tests move its clock.
export { AccountDeletionService, type DeletionTick } from './service/account-deletion.service';
// The review sign-in's number is checked at boot against the one rule the sign-in route applies (adapters/review).
export { normalisePhone } from './service/phone';
export { VERIFICATION, type VerificationPort, type StartOutcome, type CheckOutcome } from './service/verification';
// The admin connector (ops, ADR-0004) mints a short access token for the connected admin and re-reads their role.
export { TokenService } from './service/tokens';
export { RolesService } from './service/roles.service';
