export interface ProfileAccountUser {
  id: number;
  email: string;
  username: string;
  role: 'USER' | 'ADMIN' | string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UserProfile{
  id: number;
  fullName: string;
  phoneNumber: string;
  email: string;
  avatarUrl: string;
  user: ProfileAccountUser;
  active: boolean;
}

export interface ShippingAddressItem {
  id: number;
  street: string;
  city: string;
  country: string;
  postalCode: string;
  phoneNumber: string;
  isDefault?: boolean;
}

export interface CreateUserProfileInput {
  fullName: string,
  phoneNumber: string,
  email: string,
  avatarUrl: File | string | null
}

type UpdateUserProfileInput = Partial<CreateUserProfileInput>;

export interface UpdateUserProfileArg {
  id: number,
  payload: UpdateUserProfileInput | FormData
}