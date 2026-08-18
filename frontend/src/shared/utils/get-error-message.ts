import { isAxiosError } from "axios";

/**
 * Pulls the backend's actual validation/error message out of an
 * axios error (Nest's exception filters send it as `message`,
 * either a string or — from class-validator — an array of
 * strings), falling back to a generic message so callers always
 * have something safe to show in a toast.
 */
export function getErrorMessage(
  error: unknown,
  fallback = "Something went wrong",
) {
  if (isAxiosError(error)) {
    const data = error.response?.data as
      | { message?: string | string[] }
      | undefined;

    const message = data?.message;

    if (Array.isArray(message)) {
      return message.join(", ");
    }

    if (message) {
      return message;
    }
  }

  return fallback;
}
