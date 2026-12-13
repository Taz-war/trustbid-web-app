"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { apiClient, ApiError } from "@/lib/api/client";
import type { LoginRequest, SessionResponse } from "@/lib/api/schemas/dto";
import type { UserRole } from "@/lib/api/schemas/common";

export const SESSION_QUERY_KEY = ["auth", "session"] as const;

export function getRoleHomePath(role: UserRole): string {
  switch (role) {
    case "PM":
      return "/pm/rfps";
    case "VENDOR":
      return "/vendor/opportunities";
    case "BOMA_TEAM":
      return "/admin/dashboard";
    case "OPERATOR":
      return "/operator";
  }
}

export function getRoleLoginPath(role: UserRole): string {
  switch (role) {
    case "PM":
      return "/pm/login";
    case "VENDOR":
      return "/vendor/login";
    case "BOMA_TEAM":
      return "/admin/login";
    case "OPERATOR":
      return "/admin/login";
  }
}

export function useSession() {
  return useQuery<SessionResponse | null>({
    queryKey: SESSION_QUERY_KEY,
    queryFn: async () => {
      try {
        return await apiClient.get<SessionResponse>("/api/v1/auth/session");
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          return null;
        }
        throw err;
      }
    },
    staleTime: 60_000,
    retry: false,
  });
}

export function useLogin() {
  const qc = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: (payload: LoginRequest) =>
      apiClient.post<SessionResponse>("/api/v1/auth/login", payload),
    onSuccess: (session) => {
      qc.setQueryData(SESSION_QUERY_KEY, session);
      router.push(getRoleHomePath(session.user.role));
    },
  });
}

export function useLogout() {
  const qc = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: async (role?: UserRole) => {
      await apiClient.post("/api/v1/auth/logout");
      return role;
    },
    onSettled: (_data, _error, role) => {
      qc.setQueryData(SESSION_QUERY_KEY, null);
      qc.removeQueries({ queryKey: SESSION_QUERY_KEY });
      router.replace(role ? getRoleLoginPath(role) : "/pm/login");
    },
  });
}
