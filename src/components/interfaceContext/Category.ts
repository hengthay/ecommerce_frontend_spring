export interface Category {
  id: number,
  name: string,
  description: string,
  type: string,
  active: boolean,
  createdAt: Date,
  updatedAt: Date
}

export interface CreateCategoryInput {
  name: string,
  description?: string,
  type: string
}

export type UpdateCategoryInput = Partial<CreateCategoryInput>;

export interface UpdateCategoryArg {
  id: number | string,
  payload: UpdateCategoryInput
}