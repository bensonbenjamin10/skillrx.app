// The identity context's public entry. Other contexts import only from here.
export { IdentityModule } from './identity.module';
export { AuthGuard, CurrentDoctor } from './http/auth.guard';
export { AdminGuard } from './http/admin.guard';
export { DirectoryService } from './service/directory.service';
export { VERIFICATION, type VerificationPort, type StartOutcome, type CheckOutcome } from './service/verification';
