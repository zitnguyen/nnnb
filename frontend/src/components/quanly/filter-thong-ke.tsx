import { ChevronDown, Calendar } from "lucide-react";
import { useState } from "react";
import { DanhMuc } from "@/types/types";

interface FilterStatisticsProps {
  onDateChange?: (fromDate: string, toDate: string) => void;
  onCategoryChange?: (categoryId: number) => void;
  onPeriodChange?: (period: "day" | "month" | "year") => void;
  /** Gọi khi bấm Áp dụng: truyền period, fromDate, toDate để thống kê theo khoảng thời gian */
  onApplyFilter?: (period: "day" | "month" | "year", fromDate: string, toDate: string) => void;
  categories: DanhMuc[];
  selectedYear?: string;
  onYearChange?: (year: string) => void;
  years: Array<number | string>;
}

export default function FilterThongKe({
  onDateChange,
  onCategoryChange,
  onPeriodChange,
  onApplyFilter,
  categories,
  selectedYear,
  onYearChange,
  years,
}: FilterStatisticsProps) {
  const [period, setPeriod] = useState<"day" | "month" | "year">("day");
  const [category, setCategory] = useState<number>(0);
  const [fromDate, setFromDate] = useState<string>(() => {
    const today = new Date();
    // Mặc định: 30 ngày gần nhất
    const thirtyDaysAgo = new Date(today);
    thirtyDaysAgo.setDate(today.getDate() - 30);
    return thirtyDaysAgo.toISOString().split("T")[0];
  });
  const [toDate, setToDate] = useState<string>(() =>
    new Date().toISOString().split("T")[0],
  );

  const handlePeriodChange = (newPeriod: "day" | "month" | "year") => {
    setPeriod(newPeriod);

    const today = new Date();

    if (newPeriod === "day") {
      // 30 ngày gần nhất
      const thirtyDaysAgo = new Date(today);
      thirtyDaysAgo.setDate(today.getDate() - 30);
      setFromDate(thirtyDaysAgo.toISOString().split("T")[0]);
      setToDate(today.toISOString().split("T")[0]);
    } else if (newPeriod === "month") {
      // Từ đầu tháng đến cuối tháng hiện tại
      const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
      const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);
      setFromDate(startOfMonth.toISOString().split("T")[0]);
      setToDate(endOfMonth.toISOString().split("T")[0]);
    } else if (newPeriod === "year") {
      // Cả năm đang chọn (hoặc năm hiện tại nếu chưa chọn)
      const yearNumber = Number(selectedYear || today.getFullYear());
      const startOfYear = new Date(yearNumber, 0, 1);
      const endOfYear = new Date(yearNumber, 11, 31);
      setFromDate(startOfYear.toISOString().split("T")[0]);
      setToDate(endOfYear.toISOString().split("T")[0]);
    }

    onPeriodChange?.(newPeriod);
  };

  const handleCategoryChange = (newCategory: number) => {
    setCategory(newCategory);
    onCategoryChange?.(newCategory);
  };

  const handleDateChange = () => {
    onDateChange?.(fromDate, toDate);
    onApplyFilter?.(period, fromDate, toDate);
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow mb-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-gray-800">Bộ lọc</h3>
        <p className="text-xs text-gray-500">
          Áp dụng cho biểu đồ và thẻ thống kê (doanh thu, thuế, tiền thừa) theo khoảng thời gian khi bấm Áp dụng.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {/* Period Selector */}
        <div className="flex flex-col gap-2">
          <label className="text-sm font-semibold text-gray-700">
            Loại thời gian
          </label>
          <div className="flex gap-2">
            <button
              onClick={() => handlePeriodChange("day")}
              className={`flex-1 px-3 py-2 rounded-lg font-medium transition-all text-sm ${
                period === "day"
                  ? "bg-orange-500 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
              type="button"
            >
              Ngày
            </button>
            <button
              onClick={() => handlePeriodChange("month")}
              className={`flex-1 px-3 py-2 rounded-lg font-medium transition-all text-sm ${
                period === "month"
                  ? "bg-orange-500 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              Tháng
            </button>
            <button
              onClick={() => handlePeriodChange("year")}
              className={`flex-1 px-3 py-2 rounded-lg font-medium transition-all text-sm ${
                period === "year"
                  ? "bg-orange-500 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              Năm
            </button>
          </div>
        </div>

        {/* From Date */}
        <div className="flex flex-col gap-2">
          <label className="text-sm font-semibold text-gray-700">Từ ngày</label>
          <div className="relative">
            <Calendar
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm"
            />
          </div>
        </div>

        {/* To Date */}
        <div className="flex flex-col gap-2">
          <label className="text-sm font-semibold text-gray-700">
            Đến ngày
          </label>
          <div className="relative">
            <Calendar
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm"
            />
          </div>
        </div>

        {/* Category */}
        <div className="flex flex-col gap-2">
          <label className="text-sm font-semibold text-gray-700">
            Danh mục
          </label>
          <div className="relative">
            <select
              value={category}
              onChange={(e) => handleCategoryChange(Number(e.target.value))}
              className="appearance-none w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-orange-500"
            >
              <option value={0}>Tất cả</option>
              {categories.map((cat) => (
                <option key={cat.id_danh_muc} value={cat.id_danh_muc}>
                  {cat.ten_danh_muc}
                </option>
              ))}
            </select>
            <ChevronDown
              size={16}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
            />
          </div>
        </div>

        {/* Year */}
        <div className="flex flex-col gap-2">
          <label className="text-sm font-semibold text-gray-700">Năm</label>
          <div className="relative">
            <select
              value={selectedYear || new Date().getFullYear()}
              onChange={(e) => onYearChange?.(e.target.value)}
              className="appearance-none w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-orange-500"
            >
              {years.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
            <ChevronDown
              size={16}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
            />
          </div>
        </div>
      </div>

      {/* Apply Button */}
      <div className="flex justify-end mt-4">
        <button
          onClick={handleDateChange}
          className="px-6 py-2 bg-orange-500 text-white rounded-lg font-semibold hover:bg-orange-600 transition-all shadow"
        >
          Áp dụng
        </button>
      </div>
    </div>
  );
}
