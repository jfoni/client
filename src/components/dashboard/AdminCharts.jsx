"use client";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

const COLORS = ["#484A36", "#54626f", "#8c7a5b", "#a66353", "#6d8273", "#c4a484"];

export default function AdminCharts({ salesSeries = [], categorySeries = [] }) {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Sales Bar Chart */}
      <div className="rounded-2xl border border-[#484A36]/20 bg-[#FAF8F5] p-5 dark:border-[#3D2E2E] dark:bg-[#241B1B]">
        <h3 className="mb-4 text-sm font-semibold text-[#484A36] dark:text-[#FAF8F5]">
          Sales Overview
        </h3>
        {salesSeries.length === 0 ? (
          <div className="flex h-64 items-center justify-center text-sm text-[#54626f]">
            No sales data yet
          </div>
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={salesSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#484A3622" />
                <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip
                  formatter={(value) => [`$${Number(value).toFixed(2)}`, "Amount"]}
                />
                <Bar dataKey="amount" fill="#484A36" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Artworks by Category Pie Chart */}
      <div className="rounded-2xl border border-[#484A36]/20 bg-[#FAF8F5] p-5 dark:border-[#3D2E2E] dark:bg-[#241B1B]">
        <h3 className="mb-4 text-sm font-semibold text-[#484A36] dark:text-[#FAF8F5]">
          Artworks by Category
        </h3>
        {categorySeries.length === 0 ? (
          <div className="flex h-64 items-center justify-center text-sm text-[#54626f]">
            No artwork categories yet
          </div>
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categorySeries}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={85}
                  label
                >
                  {categorySeries.map((entry, idx) => (
                    <Cell
                      key={entry.name || idx}
                      fill={COLORS[idx % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}
