import { useState, useEffect } from "react";

function SummaryCards() {
  const [summary, setSummary] = useState(null);

  useEffect(() => {
    fetch("https://fintrack-backend-95ei.onrender.com/api/dashboard/summary")
      .then((response) => response.json())
      .then((data) => {
        setSummary(data);
      })
      .catch((error) => {
        console.error("Error fetching summary:", error);
      });
  }, []);

  if (!summary) {
    return <p>Loading dashboard...</p>;
  }

  return (
    <div className="summary-cards">
      <div className="summary-card">
        <p>Total Income</p>
        <h2>₹{Number(summary.total_income).toLocaleString("en-IN")}</h2>
      </div>

      <div className="summary-card">
        <p>Total Expenses</p>
        <h2>₹{Number(summary.total_expenses).toLocaleString("en-IN")}</h2>
      </div>

      <div className="summary-card">
        <p>Current Balance</p>
        <h2>₹{Number(summary.balance).toLocaleString("en-IN")}</h2>
      </div>
    </div>
  );
}

export default SummaryCards;
