import type { LoginRequest } from '../../shared/interfaces/login-request.interface';
import type { UserType } from '../../shared/interfaces/user-type';

export const guestAccounts: Readonly<Record<UserType, LoginRequest>> = {
  customer: { username: 'andrey', password: 'asdasd' },
  business: { username: 'kevin', password: 'asdasd24' },
};
