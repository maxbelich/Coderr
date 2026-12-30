import type { UserType } from './user-type';

export interface Profile {
  readonly user: number;
  readonly username: string;
  readonly first_name: string;
  readonly last_name: string;
  readonly file: string | null;
  readonly location: string;
  readonly tel: string;
  readonly description: string;
  readonly working_hours: string;
  readonly type: UserType;
  readonly email: string;
  readonly created_at: string;
}
