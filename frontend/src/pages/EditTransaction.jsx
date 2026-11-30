import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";

function EditTransaction() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [amount, setAmount] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [description, setDescription] = useState("");
  const [transactionDate, setTransactionDate] = useState("");
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadTransaction() {
      try {
        const [transactionResponse, categoryResponse] = await Promise.all([
          fetch("https://fintrack-backend-95ei.onrender.com/api/transactions"),
          fetch("https://fintrack-backend-95ei.onrender.com/api/categories"),
        ]);

        if (!transactionResponse.ok || !categoryResponse.ok) {
          throw new Error("Failed to load transaction details");
        }

        const transactions = await transactionResponse.json();
        const categoryData = await categoryResponse.json();

        const transaction = transactions.find(
          (item) => String(item.transaction_id) === id,
        );

        if (!transaction) {
          throw new Error("Transaction not found");
        }

        setAmount(String(transaction.amount));
        setCategoryId(String(transaction.category_id));
        setDescription(transaction.description || "");
        setTransactionDate(String(transaction.transaction_date).slice(0, 10));
        setCategories(categoryData);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadTransaction();
  }, [id]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    try {
      const response = await fetch(
        `https://fintrack-backend-95ei.onrender.com/api/transactions/${id}`,
        {
          method: "PUT",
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
          data.errors?.join(", ") ||
            data.error ||
            "Failed to update transaction",
        );
      }

      navigate("/transactions");
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <p>Loading transaction...</p>;

  return (
    <div className="add-transaction-page">
      <h1>Edit Transaction</h1>
      <p>Update the details of your transaction.</p>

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
          Save Changes
        </button>
      </form>

      {error && <p className="form-error">{error}</p>}
    </div>
  );
}

export default EditTransaction;
