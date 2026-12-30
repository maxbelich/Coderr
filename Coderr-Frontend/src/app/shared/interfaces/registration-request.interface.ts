import { UserType } from './user-type';

export interface RegistrationRequest {
  readonly username: string;
  readonly email: string;
  readonly password: string;
  readonly repeated_password: string;
  readonly type: UserType;
}
