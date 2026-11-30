import { useState, useEffect } from "react";

function RecentTransactions() {
  const [transactions, setTransactions] = useState([]);

  useEffect(() => {
    fetch("https://fintrack-backend-95ei.onrender.com/api/transactions")
      .then((response) => response.json())
      .then((data) => {
        setTransactions(data.slice(0, 5));
      })
      .catch((error) => {
        console.error("Error fetching transactions:", error);
      });
  }, []);

  return (
    <div className="recent-transactions">
      <h2>Recent Transactions</h2>

      <table>
        <thead>
          <tr>
            <th>Description</th>
            <th>Category</th>
            <th>Date</th>
            <th>Amount</th>
            <th>Type</th>
          </tr>
        </thead>

        <tbody>
          {transactions.map((transaction) => (
            <tr key={transaction.transaction_id}>
              <td>{transaction.description || "-"}</td>
              <td>{transaction.category_name}</td>
              <td>
                {new Date(transaction.transaction_date).toLocaleDateString(
                  "en-IN",
                )}
              </td>
              <td>₹{Number(transaction.amount).toLocaleString("en-IN")}</td>
              <td>{transaction.type}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default RecentTransactions;
