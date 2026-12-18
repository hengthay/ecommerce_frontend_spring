export interface Dashboard {
  totalIncome: number,
  paidOrders: number,
  unpaidOrders: number,
  averageOrderValue: number,
  unitsSold: number
}

export interface MonthlyIncome {
  year: number,
  month: number,
  totalIncome: number
}

export interface CategoryIncome {
  categoryName: string,
  totalIncome: number
}

export interface TopProduct {
  productId: number,
  title: string,
  categoryName: string,
  unitPrice: number,
  unitsSold: number,
  stockLeft: number,
  totalIncome: number
}

export interface MonthlyIncomeInput {
  startDate: string,
  endDate: string
}