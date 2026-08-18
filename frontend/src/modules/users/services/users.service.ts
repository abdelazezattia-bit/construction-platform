import { api } from "@/shared/services/api";

import { AppUser } from "../types/users.types";

export async function getUsers(
  includeInactive = false,
): Promise<AppUser[]> {
  const response = await api.get(
    "/users",
    {
      params: includeInactive
        ? { includeInactive: "true" }
        : undefined,
    },
  );

  return response.data;
}

export async function getUser(
  id: string,
): Promise<AppUser> {
  const response = await api.get(
    `/users/${id}`,
  );

  return response.data;
}

export async function createUser(data: {
  fullName: string;
  email: string;
  password: string;
  role?: "ADMIN" | "EMPLOYEE";
  jobTitle?: string;
  department?: string;
}): Promise<AppUser> {
  const response = await api.post(
    "/users",
    data,
  );

  return response.data;
}

export async function updateUser(
  id: string,
  data: {
    fullName?: string;
    role?: "ADMIN" | "EMPLOYEE";
    jobTitle?: string;
    department?: string;
    phone?: string;
    employeeCode?: string;
    isActive?: boolean;
    password?: string;
  },
): Promise<AppUser> {
  const response = await api.patch(
    `/users/${id}`,
    data,
  );

  return response.data;
}

export async function updateMyProfile(data: {
  fullName?: string;
  jobTitle?: string;
  department?: string;
  phone?: string;
  password?: string;
}): Promise<AppUser> {
  const response = await api.patch(
    "/users/me",
    data,
  );

  return response.data;
}
