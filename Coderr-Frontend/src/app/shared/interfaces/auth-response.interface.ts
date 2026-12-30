export interface AuthResponse {
  readonly token: string;
  readonly username: string;
  readonly email: string;
  readonly user_id: number;
}
