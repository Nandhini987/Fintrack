import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

function Transactions() {
  const navigate = useNavigate();

  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);

  // Filter states
  const [month, setMonth] = useState("");
  const [year, setYear] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [minAmount, setMinAmount] = useState("");
  const [sortOrder, setSortOrder] = useState("");
  const [category, setCategory] = useState("");
  const [type, setType] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    Promise.all([
      fetch("https://fintrack-backend-95ei.onrender.com/api/transactions").then(
        (res) => {
          if (!res.ok) throw new Error("Failed to fetch transactions");
          return res.json();
        },
      ),
      fetch("https://fintrack-backend-95ei.onrender.com/api/categories").then(
        (res) => {
          if (!res.ok) throw new Error("Failed to fetch categories");
          return res.json();
        },
      ),
    ])
      .then(([transactionData, categoryData]) => {
        setTransactions(transactionData);
        setCategories(categoryData);
      })
      .catch((error) => {
        console.error("Error fetching data:", error);
      });
  }, []);

  // Apply filters
  const filteredTransactions = transactions.filter((transaction) => {
    const date = String(transaction.transaction_date).slice(0, 10);
    const transactionMonth = Number(date.slice(5, 7));
    const transactionYear = Number(date.slice(0, 4));
    const amount = Number(transaction.amount);

    if (month && transactionMonth !== Number(month)) return false;
    if (year && transactionYear !== Number(year)) return false;
    if (fromDate && date < fromDate) return false;
    if (toDate && date > toDate) return false;
    if (minAmount !== "" && amount < Number(minAmount)) return false;

    if (category && String(transaction.category_id) !== category) {
      return false;
    }

    if (type && transaction.type !== type) return false;

    if (
      search &&
      !String(transaction.description || "")
        .toLowerCase()
        .includes(search.toLowerCase())
    ) {
      return false;
    }

    return true;
  });

  // Sort without modifying the filtered array
  const sortedTransactions = [...filteredTransactions].sort((a, b) => {
    if (sortOrder === "high") {
      return Number(b.amount) - Number(a.amount);
    }

    if (sortOrder === "low") {
      return Number(a.amount) - Number(b.amount);
    }

    return 0;
  });

  function resetFilters() {
    setMonth("");
    setYear("");
    setFromDate("");
    setToDate("");
    setMinAmount("");
    setSortOrder("");
    setCategory("");
    setType("");
    setSearch("");
  }

  // Available years from transaction data
  const years = [
    ...new Set(transactions.map((t) => String(t.transaction_date).slice(0, 4))),
  ].sort();

  async function handleDelete(id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this transaction?",
    );

    if (!confirmed) return;

    try {
      const response = await fetch(
        `https://fintrack-backend-95ei.onrender.com/api/transactions/${id}`,
        { method: "DELETE" },
      );

      if (!response.ok) {
        throw new Error("Failed to delete transaction");
      }

      setTransactions((prev) =>
        prev.filter((transaction) => transaction.transaction_id !== id),
      );
    } catch (error) {
      alert(error.message);
    }
  }

  function handleEdit(transaction) {
    navigate(`/edit-transaction/${transaction.transaction_id}`);
  }

  return (
    <div className="transactions-page">
      <h1>Transactions</h1>
      <p>Manage your income and expenses.</p>

      <div className="filters">
        <div className="filter-group">
          <label>Search description</label>
          <input
            type="text"
            placeholder="Search..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="filter-group">
          <label>Month</label>
          <select value={month} onChange={(e) => setMonth(e.target.value)}>
            <option value="">All months</option>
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
          <select value={year} onChange={(e) => setYear(e.target.value)}>
            <option value="">All years</option>
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label>From date</label>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
          />
        </div>

        <div className="filter-group">
          <label>To date</label>
          <input
            type="date"
            value={toDate}
            min={fromDate || undefined}
            onChange={(e) => setToDate(e.target.value)}
          />
        </div>

        <div className="filter-group">
          <label>Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c.category_id} value={c.category_id}>
                {c.category_name}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label>Transaction type</label>
          <select value={type} onChange={(e) => setType(e.target.value)}>
            <option value="">All types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
        </div>

        <div className="filter-group">
          <label>Minimum amount (₹)</label>
          <input
            type="number"
            min="0"
            placeholder="e.g. 5000"
            value={minAmount}
            onChange={(e) => setMinAmount(e.target.value)}
          />
        </div>

        <div className="filter-group">
          <label>Sort by amount</label>
          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
          >
            <option value="">Default order</option>
            <option value="high">Highest to lowest</option>
            <option value="low">Lowest to highest</option>
          </select>
        </div>

        <button className="reset-button" onClick={resetFilters}>
          Reset filters
        </button>
      </div>

      <p className="results-count">
        Showing {sortedTransactions.length} of {transactions.length}{" "}
        transactions
      </p>

      <div className="recent-transactions">
        <table>
          <thead>
            <tr>
              <th>Description</th>
              <th>Category</th>
              <th>Date</th>
              <th>Amount</th>
              <th>Type</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {sortedTransactions.map((transaction) => (
              <tr key={transaction.transaction_id}>
                <td>{transaction.description || "-"}</td>
                <td>{transaction.category_name}</td>
                <td>
                  {new Date(
                    String(transaction.transaction_date).slice(0, 10) +
                      "T00:00:00",
                  ).toLocaleDateString("en-IN")}
                </td>
                <td>₹{Number(transaction.amount).toLocaleString("en-IN")}</td>
                <td>{transaction.type}</td>
                <td>
                  <button
                    className="edit-button"
                    onClick={() => handleEdit(transaction)}
                  >
                    Edit
                  </button>
                  <button
                    className="delete-button"
                    onClick={() => handleDelete(transaction.transaction_id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}

            {sortedTransactions.length === 0 && (
              <tr>
                <td colSpan="6">No matching transactions found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Transactions;
