import { apiFetch } from "@/lib/api/http";
import type { AccountImportRole } from "@/lib/api/csvAccounts";
import type {
  AdminUser,
  BulkCreateResponse,
  UserFormPayload,
  UserListParams,
  UserListResponse,
} from "@/lib/api/users.types";

function buildQuery(params: UserListParams): string {
  const search = new URLSearchParams();
  if (params.q) search.set("q", params.q);
  if (params.role) search.set("role", params.role);
  if (params.status) search.set("status", params.status);
  if (params.page) search.set("page", String(params.page));
  if (params.page_size) search.set("page_size", String(params.page_size));
  const query = search.toString();
  return query ? `?${query}` : "";
}

export function fetchUsers(params: UserListParams = {}): Promise<UserListResponse> {
  return apiFetch<UserListResponse>(`/api/admin/users${buildQuery(params)}`);
}

export function fetchUser(userId: number): Promise<AdminUser> {
  return apiFetch<AdminUser>(`/api/admin/users/${userId}`);
}

export function createUser(payload: UserFormPayload): Promise<AdminUser> {
  return apiFetch<AdminUser>("/api/admin/users", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateUser(
  userId: number,
  payload: Partial<UserFormPayload>,
): Promise<AdminUser> {
  return apiFetch<AdminUser>(`/api/admin/users/${userId}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function deleteUser(userId: number): Promise<void> {
  return apiFetch<void>(`/api/admin/users/${userId}`, {
    method: "DELETE",
  });
}

export function bulkCreateUsers(
  accounts: UserFormPayload[],
  importRole: AccountImportRole,
): Promise<BulkCreateResponse> {
  return apiFetch<BulkCreateResponse>("/api/admin/users/bulk", {
    method: "POST",
    body: JSON.stringify({ import_role: importRole, accounts }),
  });
}
