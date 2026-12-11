import type { User } from "./Auth";

export interface Address {
  id: number,
  userDto: User
  street: string,
  city: string,
  country: string,
  postalCode: string,
  phoneNumber: string,
  active: boolean
}

export interface CreateAddressInput {
  street: string,
  city: string,
  country: string,
  postalCode: string,
  phoneNumber: string,
}

export type UpdateAddressInput = Partial<CreateAddressInput>;

export interface UpdateAddressArg {
  id: number,
  payload: UpdateAddressInput
}