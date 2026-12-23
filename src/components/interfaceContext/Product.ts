export interface Product {
  id: number;
  title: string;
  price: number;
  stock: number;
  imageUrl: string;
  description: string;
  categoryDto: CategoryDto;
  active: boolean;
}

interface CategoryDto {
  id: number;
  name: string;
  type: string;
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}

export type ProductPagination = PageResponse<Product>;

export interface CreateProductInput {
  title: string,
  price: number,
  stock: number,
  imageUrl: string,
  description: string,
  categoryId: number,
  active: boolean
}

export type UpdateProductInput = Partial<CreateProductInput>;

export interface UpdateProductArg {
  id: number | string;
  payload: UpdateProductInput | FormData
}