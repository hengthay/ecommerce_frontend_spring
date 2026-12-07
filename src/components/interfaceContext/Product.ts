export interface Product {
  id: number;
  title: string;
  price: number;
  stock: number;
  imageUrl: string;
  description: string;
  categoryDto: CategoryDto;
}

interface CategoryDto {
  id: number;
  name: string;
  type: string;
}


export interface CreateProductInput {
  title: string,
  price: number,
  stock: number,
  imageUrl: string,
  description: string,
  categoryId: bigint
}

export type UpdateProductInput = Partial<CreateProductInput>;

export interface UpdateProductArg {
  id: number | string;
  payload: UpdateProductInput
}