export type Role = "ADMIN" | "USER" | "MANAGER";

export interface User {
  id: number,
  email: string,
  username: string,
  role: Role,
  active: boolean,
  createdAt: string,
  updatedAt: string
}

export interface RegisterUserInput {
  email: string,
  username: string,
  password: string
}

export type UpdateUserInput = {
  email: string,
  username: string
}

export interface UpdateUserInputArg {
  id: number,
  payload: UpdateUserInput
}

export interface AdminUpdateUserRoleInput {
  id: number,
  role: Role
}

export interface ChangeUserPasswordInput {
  id: number,
  oldPassword: string,
  newPassword: string
}