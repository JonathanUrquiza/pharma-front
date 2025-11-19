import { User } from './User';

export interface LoginResponseSession {
  success: boolean;
  message: string;
  user: User & {
    is_staff?: boolean;
    is_superuser?: boolean;
  };
}

