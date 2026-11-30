import { useState, useEffect } from "react";

function Budgets() {
  const [budgets, setBudgets] = useState([]);
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [error, setError] = useState("");
  const [categories, setCategories] = useState([]);
  const [categoryId, setCategoryId] = useState("");
  const [monthlyLimit, setMonthlyLimit] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  // Fetch budgets whenever month or year changes
  useEffect(() => {
    async function fetchBudgets() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(
          `https://fintrack-backend-95ei.onrender.com/api/budgets?month=${month}&year=${year}`,
        );

        if (!response.ok) {
          throw new Error("Failed to fetch budgets");
        }

        const data = await response.json();
        setBudgets(data.budgets);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchBudgets();
  }, [month, year]);

  // Fetch expense categories
  useEffect(() => {
    fetch(
      "https://fintrack-backend-95ei.onrender.com/api/categories?type=expense",
    )
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to fetch categories");
        }
        return response.json();
      })
      .then((data) => setCategories(data))
      .catch((err) => setError(err.message));
  }, []);

  async function handleAddBudget(e) {
    e.preventDefault();
    setMessage("");
    setError("");

    try {
      const response = await fetch(
        "https://fintrack-backend-95ei.onrender.com/api/budgets",
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            category_id: categoryId,
            monthly_limit: monthlyLimit,
            month,
            year,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.errors?.join(", ") || data.error || "Failed to save budget",
        );
      }

      setMessage("Budget saved successfully!");
      setCategoryId("");
      setMonthlyLimit("");
https://fintrack-backend-95ei.onrender.com/
      // Refresh budget cards
      const updatedResponse = await fetch(
        `https://fintrack-backend-95ei.onrender.com/api/budgets?month=${month}&year=${year}`,
      );

      if (!updatedResponse.ok) {
        throw new Error("Budget saved, but failed to refresh the list");
      }

      const updatedData = await updatedResponse.json();
      setBudgets(updatedData.budgets);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="budgets-page">
      <h1>Budgets</h1>
      <p>Track your monthly spending limits.</p>

      <div className="budget-filters">
        <div className="filter-group">
          <label>Month</label>
          <select
            value={month}
            onChange={(e) => setMonth(Number(e.target.value))}
          >
            {[
              "January",
              "February",
              "March",
              "April",
              "May",
              "June",
              "July",
              "August",
              "September",
              "October",
              "November",
              "December",
            ].map((name, index) => (
              <option key={index} value={index + 1}>
                {name}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label>Year</label>
          <input
            type="number"
            min="2000"
            max="2100"
            value={year}
            onChange={(e) => {
              const value = e.target.value;
              if (value !== "") setYear(Number(value));
            }}
          />
        </div>
      </div>

      {error && <p className="form-error">{error}</p>}

      {loading ? (
        <p>Loading budgets...</p>
      ) : (
        <div className="budget-list">
          {budgets.map((budget) => (
            <div className="budget-card" key={budget.budget_id}>
              <div className="budget-heading">
                <h3>{budget.category}</h3>
                <span className={`budget-status ${budget.status}`}>
                  {budget.status === "ok"
                    ? "On track"
                    : budget.status === "warning"
                      ? "Warning"
                      : "Over budget"}
                </span>
              </div>

              <p>
                Budget: ₹{Number(budget.monthly_limit).toLocaleString("en-IN")}
              </p>
              <p>Spent: ₹{Number(budget.spent).toLocaleString("en-IN")}</p>
              <p>
                Remaining: ₹{Number(budget.remaining).toLocaleString("en-IN")}
              </p>

              <div className="budget-progress">
                <div
                  className={`budget-progress-fill ${budget.status}`}
                  style={{
                    width: `${Math.min(Number(budget.percent_used), 100)}%`,
                  }}
                />
              </div>

              <small>{Number(budget.percent_used).toFixed(1)}% used</small>
            </div>
          ))}

          {budgets.length === 0 && <p>No budgets found for this month.</p>}

          <div className="budget-form-card">
            <h2>Add / Update Budget for this month</h2>

            <form onSubmit={handleAddBudget}>
              <div className="filter-group">
                <label>Expense Category</label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  required
                >
                  <option value="">Select category</option>
                  {categories.map((category) => (
                    <option
                      key={category.category_id}
                      value={category.category_id}
                    >
                      {category.category_name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="filter-group">
                <label>Monthly Limit (₹)</label>
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={monthlyLimit}
                  onChange={(e) => setMonthlyLimit(e.target.value)}
                  placeholder="Enter budget limit"
                  required
                />
              </div>

              <button type="submit" className="reset-button">
                Save Budget
              </button>
            </form>

            {message && <p className="form-success">{message}</p>}
          </div>
        </div>
      )}
    </div>
  );
}

export default Budgets;
