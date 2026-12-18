import type { AccountStatus } from "./educore";

export function canEnterWorkspace(isAdmin: boolean, status: AccountStatus | undefined): boolean {
  return isAdmin || status === "active";
}