export type ApiErrorType =
  | 'validation'
  | 'unauthorized'
  | 'forbidden'
  | 'not-found'
  | 'network'
  | 'server'
  | 'unknown';

export interface ApiError {
  readonly status: number;
  readonly type: ApiErrorType;
  readonly message: string;
  readonly fieldErrors: Readonly<Record<string, readonly string[]>>;
  readonly nonFieldErrors: readonly string[];
}
