import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchCategoryIncome,
  fetchDashboardData,
  fetchMonthlyIncome,
  fetchTopProducts,
  selectCategoryIncome,
  selectCategoryIncomeError,
  selectCategoryIncomeStatus,
  selectDashboard,
  selectDashboardError,
  selectDashboardStatus,
  selectMonthlyIncome,
  selectMonthlyIncomeError,
  selectMonthlyIncomeStatus,
  selectTopProduct,
  selectTopProductError,
  selectTopProductStatus,
} from "../components/feature/dashboards/dashboardSlice";
import type { AppDispatch } from "../app/store";
import { formatMonthShort } from "../components/helper/dateFormat";
import { formatCompactCurrency, formatCurrency } from "../components/helper/formatCurrency";

const BAR_COLORS = [
  "bg-[#DCE2DC]",
  "bg-[#D6DDD6]",
  "bg-[#D2D9D2]",
  "bg-[#6B7F74]",
  "bg-[#2C4C3E]",
  "bg-[#143627]",
];

const CATEGORY_COLORS = [
  "bg-[#1B4332]",
  "bg-[#244E3B]",
  "bg-[#C87A3B]",
  "bg-[#6E7470]",
  "bg-[#8C948E]",
];

const LOW_STOCK_THRESHOLD = 5;

const AdminDashboard = () => {
  const dispatch = useDispatch<AppDispatch>();

  // Summary KPIs
  const dashboard = useSelector(selectDashboard);
  const dashboardStatus = useSelector(selectDashboardStatus);
  const dashboardError = useSelector(selectDashboardError);

  // Monthly income
  const monthlyIncome = useSelector(selectMonthlyIncome);
  const monthlyIncomeStatus = useSelector(selectMonthlyIncomeStatus);
  const monthlyIncomeError = useSelector(selectMonthlyIncomeError);

  // Category income
  const categoryIncome = useSelector(selectCategoryIncome);
  const categoryIncomeStatus = useSelector(selectCategoryIncomeStatus);
  const categoryIncomeError = useSelector(selectCategoryIncomeError);

  // Top selling products
  const topProducts = useSelector(selectTopProduct);
  const topProductStatus = useSelector(selectTopProductStatus);
  const topProductError = useSelector(selectTopProductError);

  useEffect(() => {
    if (dashboardStatus === "idle") dispatch(fetchDashboardData());
    if (monthlyIncomeStatus === "idle") dispatch(fetchMonthlyIncome());
    if (categoryIncomeStatus === "idle") dispatch(fetchCategoryIncome());
    if (topProductStatus === "idle") dispatch(fetchTopProducts());
    
  }, [
    dispatch,
    dashboardStatus,
    monthlyIncomeStatus,
    categoryIncomeStatus,
    topProductStatus,
  ]);

  const maxMonthlyValue = Math.max(
    ...monthlyIncome.map((m) => Number(m.totalIncome)),
    0
  );

  const maxCategoryValue = Math.max(
    ...categoryIncome.map((c) => Number(c.totalIncome)),
    0
  );

  // check on low stock
  const lowStockCount = topProducts.filter(
    (p) => p.stockLeft <= LOW_STOCK_THRESHOLD
  ).length;

  const dateRangeLabel =
    monthlyIncome.length > 0
      ? `${formatMonthShort(
          monthlyIncome[0].year,
          monthlyIncome[0].month
        ).toUpperCase()} – ${formatMonthShort(
          monthlyIncome[monthlyIncome.length - 1].year,
          monthlyIncome[monthlyIncome.length - 1].month
        ).toUpperCase()} ${monthlyIncome[monthlyIncome.length - 1].year}`
      : "";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="font-serif text-3xl font-bold tracking-tight text-[#1A1C1A]">
            Product sales &amp; income
          </h2>
          <p className="text-sm text-[#6B706C] mt-1">
            Track gross product revenue, paid order volume, and top-performing
            garments.
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      {dashboardStatus === "loading" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="bg-white rounded-xl border border-[#E5E3DD] p-5 h-28 animate-pulse"
            />
          ))}
        </div>
      ) : dashboardStatus === "failed" ? (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 text-sm">
          {dashboardError ?? "Failed to load dashboard summary."}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl border border-[#E5E3DD] p-5">
            <p className="text-[11px] font-semibold tracking-wider text-[#6B706C] uppercase">
              Total Product Income
            </p>
            <p className="font-mono text-2xl font-bold text-[#1A1C1A] mt-2">
              {formatCurrency(Number(dashboard?.totalIncome ?? 0))}
            </p>
            <p className="text-xs font-medium text-[#1B4332] mt-1.5">
              From paid orders
            </p>
          </div>

          <div className="bg-white rounded-xl border border-[#E5E3DD] p-5">
            <p className="text-[11px] font-semibold tracking-wider text-[#6B706C] uppercase">
              Paid Orders
            </p>
            <p className="font-mono text-2xl font-bold text-[#1A1C1A] mt-2">
              {dashboard?.paidOrders ?? 0}
            </p>
            <p className="text-xs text-[#6B706C] mt-1.5">
              {dashboard?.unpaidOrders ?? 0} pending payment
            </p>
          </div>

          <div className="bg-white rounded-xl border border-[#E5E3DD] p-5">
            <p className="text-[11px] font-semibold tracking-wider text-[#6B706C] uppercase">
              Avg. Order Value
            </p>
            <p className="font-mono text-2xl font-bold text-[#1A1C1A] mt-2">
              {formatCurrency(Number(dashboard?.averageOrderValue ?? 0))}
            </p>
            <p className="text-xs text-[#6B706C] mt-1.5">
              Across paid orders
            </p>
          </div>

          <div className="bg-white rounded-xl border border-[#E5E3DD] p-5">
            <p className="text-[11px] font-semibold tracking-wider text-[#6B706C] uppercase">
              Units Sold
            </p>
            <p className="font-mono text-2xl font-bold text-[#1A1C1A] mt-2">
              {dashboard?.unitsSold ?? 0}
            </p>
            <p className="text-xs font-medium text-[#B4652D] mt-1.5">
              {lowStockCount} {lowStockCount === 1 ? "item" : "items"} low stock
            </p>
          </div>
        </div>
      )}

      {/* Monthly Product Income Bar Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-white rounded-xl border border-[#E5E3DD] p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-base font-semibold text-[#1A1C1A]">
              Monthly product income
            </h3>
            <span className="font-mono text-xs text-[#6B706C]">
              {dateRangeLabel}
            </span>
          </div>

          {monthlyIncomeStatus === "loading" ? (
            <div className="h-52 flex items-center justify-center text-sm text-[#6B706C]">
              Loading monthly income...
            </div>
          ) : monthlyIncomeStatus === "failed" ? (
            <div className="h-52 flex items-center justify-center text-sm text-red-600">
              {monthlyIncomeError ?? "Failed to load monthly income."}
            </div>
          ) : monthlyIncome.length === 0 ? (
            <div className="h-52 flex items-center justify-center text-sm text-[#6B706C]">
              No monthly income data available.
            </div>
          ) : (
            <>
              <div
                style={{
                  gridTemplateColumns: `repeat(${monthlyIncome.length}, minmax(0, 1fr))`,
                }}
                className="grid gap-4 items-end h-52 pt-6 border-b border-[#EFECE6] px-2"
              >
                {monthlyIncome.map((item, idx) => {
                  const value = Number(item.totalIncome);
                  const heightPercent =
                    maxMonthlyValue > 0
                      ? Math.round((value / maxMonthlyValue) * 100)
                      : 0;
                  const color = BAR_COLORS[idx % BAR_COLORS.length];

                  return (
                    <div
                      key={`${item.year}-${item.month}`}
                      className="flex flex-col items-center h-full justify-end"
                    >
                      <span className="font-mono text-xs font-medium text-[#3A3D3B] mb-2">
                        {formatCompactCurrency(value)}
                      </span>
                      <div
                        style={{ height: `${heightPercent}%` }}
                        className={`w-full max-w-11 rounded-t-md transition-all duration-300 ${color}`}
                      />
                    </div>
                  );
                })}
              </div>

              <div
                style={{
                  gridTemplateColumns: `repeat(${monthlyIncome.length}, minmax(0, 1fr))`,
                }}
                className="grid gap-4 px-2 pt-2.5 text-center"
              >
                {monthlyIncome.map((item) => (
                  <span
                    key={`${item.year}-${item.month}`}
                    className="text-xs font-medium text-[#6B706C]"
                  >
                    {formatMonthShort(item.year, item.month)}
                  </span>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Income by Category */}
        <div className="bg-white rounded-xl border border-[#E5E3DD] p-6">
          <h3 className="text-base font-semibold text-[#1A1C1A] mb-6">
            Income by category
          </h3>

          {categoryIncomeStatus === "loading" ? (
            <div className="py-12 text-center text-sm text-[#6B706C]">
              Loading category income...
            </div>
          ) : categoryIncomeStatus === "failed" ? (
            <div className="py-12 text-center text-sm text-red-600">
              {categoryIncomeError ?? "Failed to load category income."}
            </div>
          ) : categoryIncome.length === 0 ? (
            <div className="py-12 text-center text-sm text-[#6B706C]">
              No category income data available.
            </div>
          ) : (
            <div className="space-y-5">
              {categoryIncome.map((cat, idx) => {
                const value = Number(cat.totalIncome);
                const percent =
                  maxCategoryValue > 0
                    ? Math.round((value / maxCategoryValue) * 100)
                    : 0;
                const barColor = CATEGORY_COLORS[idx % CATEGORY_COLORS.length];

                return (
                  <div key={cat.categoryName}>
                    <div className="flex items-center justify-between text-sm mb-2">
                      <span className="font-medium text-[#2C2F2D]">
                        {cat.categoryName}
                      </span>
                      <span className="font-mono font-semibold text-[#1A1C1A]">
                        {formatCurrency(value)}
                      </span>
                    </div>
                    <div className="w-full h-2 bg-[#EFECE6] rounded-full overflow-hidden">
                      <div
                        style={{ width: `${percent}%` }}
                        className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Top Selling Products Table */}
      <div className="bg-white rounded-xl border border-[#E5E3DD] overflow-hidden">
        <div className="px-6 py-5 flex flex-wrap items-center justify-between gap-2 border-b border-[#EFECE6]">
          <h3 className="text-base font-semibold text-[#1A1C1A]">
            Top selling products &amp; revenue
          </h3>
        </div>

        {topProductStatus === "loading" ? (
          <div className="py-12 text-center text-sm text-[#6B706C]">
            Loading top selling products...
          </div>
        ) : topProductStatus === "failed" ? (
          <div className="py-12 text-center text-sm text-red-600">
            {topProductError ?? "Failed to load top selling products."}
          </div>
        ) : topProducts.length === 0 ? (
          <div className="py-12 text-center text-sm text-[#6B706C]">
            No product sales data available.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#FAF9F6] border-b border-[#EFECE6] text-[11px] font-semibold tracking-wider text-[#6B706C] uppercase">
                  <th className="py-3.5 px-6">Product</th>
                  <th className="py-3.5 px-6">Category</th>
                  <th className="py-3.5 px-6">Unit Price</th>
                  <th className="py-3.5 px-6">Units Sold</th>
                  <th className="py-3.5 px-6">Stock Left</th>
                  <th className="py-3.5 px-6 text-right">Total Income</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE6] text-sm">
                {topProducts.map((product) => {
                  const isLowStock = product.stockLeft <= LOW_STOCK_THRESHOLD;

                  return (
                    <tr
                      key={`${product.productId}-${product.unitPrice}`}
                      className="hover:bg-[#FAF9F6] transition-colors"
                    >
                      <td className="py-4 px-6 font-medium text-[#1A1C1A]">
                        {product.title}
                      </td>
                      <td className="py-4 px-6 text-[#6B706C]">
                        {product.categoryName ?? "Uncategorized"}
                      </td>
                      <td className="py-4 px-6 font-mono text-[#1A1C1A]">
                        {formatCurrency(Number(product.unitPrice))}
                      </td>
                      <td className="py-4 px-6 font-mono text-[#1A1C1A]">
                        {product.unitsSold}
                      </td>
                      <td
                        className={`py-4 px-6 font-mono font-semibold ${
                          isLowStock ? "text-[#B4652D]" : "text-[#1A1C1A]"
                        }`}
                      >
                        {product.stockLeft}
                      </td>
                      <td className="py-4 px-6 font-mono font-semibold text-[#1A1C1A] text-right">
                        {formatCurrency(Number(product.totalIncome))}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;