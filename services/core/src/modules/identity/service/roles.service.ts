import { Inject, Injectable } from '@nestjs/common';
import type { Role } from '@skillrx/contracts';
import { ENV, type Env } from '../../../config/env';
import { roleOf } from '../domain/role';
import { ACCOUNTS, type Accounts } from '../repository/accounts';

/** Decides a doctor's role from ADMIN_PHONES (read once at boot), looked up afresh on every call. */
@Injectable()
export class RolesService {
  private readonly admins: readonly string[];

  constructor(
    @Inject(ENV) env: Pick<Env, 'ADMIN_PHONES'>,
    @Inject(ACCOUNTS) private readonly accounts: Accounts,
  ) {
    this.admins = env.ADMIN_PHONES;
  }

  roleOfPhone(phoneE164: string): Role {
    return roleOf(phoneE164, this.admins);
  }

  /** The doctor's role now; null when there is no such doctor. */
  async roleOf(doctorId: string): Promise<Role | null> {
    const d = await this.accounts.findById(doctorId);
    return d ? this.roleOfPhone(d.phoneE164) : null;
  }

  /** The accounts of the admins who have one: whom to tell when something waits for an admin. */
  async adminIds(): Promise<string[]> {
    const found = await Promise.all(this.admins.map((phone) => this.accounts.findByPhone(phone)));
    return found.flatMap((d) => (d ? [d.id] : []));
  }
}
