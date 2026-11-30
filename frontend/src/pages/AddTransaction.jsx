import { useState, useEffect } from "react";

function AddTransaction() {
  const [categories, setCategories] = useState([]);
  const [amount, setAmount] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [description, setDescription] = useState("");
  const [transactionDate, setTransactionDate] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("https://fintrack-backend-95ei.onrender.com//api/categories")
      .then((response) => response.json())
      .then((data) => setCategories(data))
      .catch(() => setError("Could not load categories"));
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage("");
    setError("");

    try {
      const response = await fetch(
        "https://fintrack-backend-95ei.onrender.com/api/transactions",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            amount,
            category_id: categoryId,
            description,
            transaction_date: transactionDate,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.errors?.join(", ") || data.error || "Failed to add transaction",
        );
      }

      setMessage("Transaction added successfully!");
      setAmount("");
      setCategoryId("");
      setDescription("");
      setTransactionDate("");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="add-transaction-page">
      <h1>Add Transaction</h1>
      <p>Record a new income or expense.</p>

      <form className="transaction-form" onSubmit={handleSubmit}>
        <div className="filter-group">
          <label>Amount (₹)</label>
          <input
            type="number"
            min="0.01"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />
        </div>

        <div className="filter-group">
          <label>Category</label>
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            required
          >
            <option value="">Select category</option>
            {categories.map((category) => (
              <option key={category.category_id} value={category.category_id}>
                {category.category_name} ({category.type})
              </option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label>Description</label>
          <input
            type="text"
            placeholder="e.g. Grocery shopping"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div className="filter-group">
          <label>Transaction Date</label>
          <input
            type="date"
            value={transactionDate}
            onChange={(e) => setTransactionDate(e.target.value)}
            required
          />
        </div>

        <button type="submit" className="reset-button">
          Add Transaction
        </button>
      </form>

      {message && <p className="form-success">{message}</p>}
      {error && <p className="form-error">{error}</p>}
    </div>
  );
}

export default AddTransaction;
