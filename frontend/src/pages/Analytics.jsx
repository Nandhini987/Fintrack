import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const COLORS = [
  "#8b7cff",
  "#36cfc9",
  "#fbbf24",
  "#f87171",
  "#60a5fa",
  "#c084fc",
  "#fb923c",
];

function Analytics() {
  const [mode, setMode] = useState("year");
  const [year, setYear] = useState(2026);
  const [month, setMonth] = useState(11);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");

    const url =
      mode === "year"
        ? `https://fintrack-backend-95ei.onrender.com/api/dashboard/summary?year=${year}`
        : `https://fintrack-backend-95ei.onrender.com/api/dashboard/summary?month=${month}&year=${year}`;

    fetch(url)
      .then((response) => {
        if (!response.ok) throw new Error("Could not load analytics");
        return response.json();
      })
      .then((data) => setSummary(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [mode, year, month]);

  const formatMoney = (value) =>
    `₹${Number(value || 0).toLocaleString("en-IN", {
      maximumFractionDigits: 2,
    })}`;

  if (loading) return <p>Loading analytics...</p>;
  if (error) return <p className="form-error">{error}</p>;
  if (!summary) return <p>No analytics data available.</p>;

  const savingsRate =
    summary.total_income > 0
      ? Math.max(0, (summary.balance / summary.total_income) * 100)
      : 0;

  const topCategories = [...summary.expenses_by_category]
    .sort((a, b) => Number(b.total) - Number(a.total))
    .slice(0, 3);

  return (
    <div className="analytics-page">
      <div className="analytics-header">
        <div>
          <h1>Analytics</h1>
          <p>Understand your income, expenses and spending patterns.</p>
        </div>

        <div className="analytics-period">
          <select value={mode} onChange={(e) => setMode(e.target.value)}>
            <option value="year">Yearly</option>
            <option value="month">Monthly</option>
          </select>

          {mode === "month" && (
            <select
              value={month}
              onChange={(e) => setMonth(Number(e.target.value))}
            >
              {Array.from({ length: 12 }, (_, i) => (
                <option key={i + 1} value={i + 1}>
                  {new Date(2000, i).toLocaleString("en-IN", {
                    month: "long",
                  })}
                </option>
              ))}
            </select>
          )}

          <select
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
          >
            {[2026, 2025, 2024].map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="analytics-summary">
        <div className="analytics-card">
          <p>Total Income</p>
          <h2 className="income-text">{formatMoney(summary.total_income)}</h2>
        </div>

        <div className="analytics-card">
          <p>Total Expenses</p>
          <h2 className="expense-text">
            {formatMoney(summary.total_expenses)}
          </h2>
        </div>

        <div className="analytics-card">
          <p>Net Savings</p>
          <h2>{formatMoney(summary.balance)}</h2>
        </div>

        <div className="analytics-card">
          <p>Savings Rate</p>
          <h2>{savingsRate.toFixed(1)}%</h2>
        </div>
      </div>

      <div className="analytics-grid">
        <section className="analytics-panel trend-panel">
          {mode === "year" ? (
            <>
              <h2>Income vs Expenses</h2>
              <p className="panel-description">
                Monthly financial trends for {year}
              </p>

              <ResponsiveContainer width="100%" height={320}>
                <AreaChart data={summary.monthly}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip formatter={(value) => formatMoney(value)} />
                  <Legend />

                  <Area
                    type="monotone"
                    dataKey="income"
                    name="Income"
                    stroke="#8b7cff"
                    fill="url(#incomeGradient)"
                  />

                  <Area
                    type="monotone"
                    dataKey="expenses"
                    name="Expenses"
                    stroke="#36cfc9"
                    fill="url(#expenseGradient)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </>
          ) : (
            <>
              <h2>Top 3 Expense Categories</h2>
              <p className="panel-description">
                Your highest spending categories this month
              </p>

              {topCategories.length === 0 ? (
                <p className="empty-analytics">
                  No expense data available for this month.
                </p>
              ) : (
                <div className="top-categories-list">
                  {topCategories.map((item, index) => (
                    <div className="top-category-item" key={item.category}>
                      <div className="top-category-info">
                        <span className="top-category-rank">#{index + 1}</span>
                        <span>{item.category}</span>
                      </div>

                      <strong>{formatMoney(item.total)}</strong>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </section>

        <section className="analytics-panel category-panel">
          <h2>Expense Breakdown</h2>
          <p className="panel-description">Where your money goes</p>

          {summary.expenses_by_category.length === 0 ? (
            <p className="empty-analytics">No expense data available.</p>
          ) : (
            <>
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie
                    data={summary.expenses_by_category}
                    dataKey="total"
                    nameKey="category"
                    innerRadius={65}
                    outerRadius={100}
                    paddingAngle={3}
                  >
                    {summary.expenses_by_category.map((entry, index) => (
                      <Cell
                        key={entry.category}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatMoney(value)} />
                </PieChart>
              </ResponsiveContainer>

              <div className="category-legend">
                {summary.expenses_by_category.map((item, index) => (
                  <div className="category-legend-item" key={item.category}>
                    <span>
                      <i
                        style={{ background: COLORS[index % COLORS.length] }}
                      />
                      {item.category}
                    </span>
                    <strong>{formatMoney(item.total)}</strong>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}

export default Analytics;
