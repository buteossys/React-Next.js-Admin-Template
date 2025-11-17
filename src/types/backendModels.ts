// src/types/backendModels.ts - Simplified (no project types)

export type BackendUserRole = "super_admin" | "admin" | "developer";

export interface BackendUserModel {
  id?: string;
  email: string;
  first_name?: string;
  last_name?: string;
  role: BackendUserRole;
  is_active: boolean;
  created_at: string;
  updated_at?: string;
  last_login_at?: string;
}

export interface BackendUserCreate {
  email: string;
  password: string;
  first_name?: string;
  last_name?: string;
  role?: BackendUserRole;
}

export interface BackendUserLogin {
  email: string;
  password: string;
}

export interface BackendAuthResponse {
  access_token: string;
  token_type: string;
  user_id: string;
  role: BackendUserRole;
}

