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
