export interface AppUser {
  id: string;

  fullName: string;

  email: string;

  role: "ADMIN" | "EMPLOYEE";

  jobTitle?: string | null;

  department?: string | null;

  phone?: string | null;

  employeeCode?: string | null;

  avatar?: string | null;

  isActive: boolean;

  createdAt: string;
}
