import { api } from "@/shared/services/api";

export interface CurrentUserPayload {
  sub: string;

  email: string;

  role: "ADMIN" | "EMPLOYEE";
}

export async function getCurrentUserPayload(): Promise<
  CurrentUserPayload
> {
  const response = await api.get("/auth/me");

  return response.data;
}
