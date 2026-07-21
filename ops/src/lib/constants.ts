export const ROLES = ["ADMIN", "OFFICE", "DRIVER"] as const;
export type Role = (typeof ROLES)[number];

export const SESSION_COOKIE = "loc_ops_session";
export const SESSION_DAYS = 14;

export function isOfficeRole(role: string) {
  return role === "ADMIN" || role === "OFFICE";
}
