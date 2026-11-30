import { useState, useEffect } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

function MonthlyOverview() {
  const [data, setData] = useState([]);
  const [year, setYear] = useState(2026);

  useEffect(() => {
    fetch(
      `https://fintrack-backend-95ei.onrender.com/api/dashboard/summary?year=${year}`,
    )
      .then((response) => {
        if (!response.ok) throw new Error("Failed to fetch overview");
        return response.json();
      })
      .then((result) => setData(result.monthly))
      .catch((error) => console.error(error));
  }, [year]);

  return (
    <div className="monthly-overview">
      <div className="overview-heading">
        <div>
          <h2>Monthly Overview</h2>
          <p>Income vs expenses throughout the year</p>
        </div>

        <select value={year} onChange={(e) => setYear(Number(e.target.value))}>
          <option value={2026}>2026</option>
          <option value={2025}>2025</option>
          <option value={2024}>2024</option>
        </select>
      </div>

      <div className="overview-chart">
        {data.length === 0 ? (
          <p>No transaction data available for this year.</p>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <ResponsiveContainer width="100%" height={320}>
              <AreaChart data={data}>
                <defs>
                  <linearGradient
                    id="incomeGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="5%" stopColor="#8b7cff" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#8b7cff" stopOpacity={0} />
                  </linearGradient>

                  <linearGradient
                    id="expenseGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="5%" stopColor="#36cfc9" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#36cfc9" stopOpacity={0} />
                  </linearGradient>
                </defs>

                <CartesianGrid stroke="#29334d" strokeDasharray="3 3" />
                <XAxis dataKey="month" stroke="#aab3c5" />
                <YAxis stroke="#aab3c5" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#151e33",
                    border: "1px solid #394665",
                    borderRadius: "10px",
                    color: "#fff",
                  }}
                  formatter={(value) =>
                    `₹${Number(value).toLocaleString("en-IN")}`
                  }
                />
                <Legend />

                <Area
                  type="monotone"
                  dataKey="income"
                  name="Income"
                  stroke="#8b7cff"
                  strokeWidth={3}
                  fill="url(#incomeGradient)"
                />

                <Area
                  type="monotone"
                  dataKey="expenses"
                  name="Expenses"
                  stroke="#36cfc9"
                  strokeWidth={3}
                  fill="url(#expenseGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}

export default MonthlyOverview;
