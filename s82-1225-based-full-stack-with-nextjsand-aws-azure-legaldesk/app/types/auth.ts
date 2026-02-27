export type UserRole = "admin" | "partner" | "associate" | "clerk";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string, role: UserRole) => Promise<void>;
  logout: () => Promise<void>;
  hasRole: (requiredRole: UserRole) => boolean;
  canAccessPage: (requiredRoles: UserRole[]) => boolean;
}
