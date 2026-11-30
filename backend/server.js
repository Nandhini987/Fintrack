const express = require("express");
const cors = require("cors");
const pool = require("./db");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Welcome to FinTrack!");
});

app.get("/api/transactions", async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT t.transaction_id,t.category_id, t.amount,
                    t.description, t.transaction_date,
                    c.category_name, c.type
             FROM transactions t
             JOIN categories c
             ON t.category_id = c.category_id
             ORDER BY t.transaction_date DESC`,
    );

    res.json(rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Failed to fetch transactions" });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

app.get("/api/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");

    res.json({
      status: "ok",
      message: "Database connected successfully!",
    });
  } catch (err) {
    console.error(err.message);

    res.status(500).json({
      status: "error",
      message: "Database connection failed",
    });
  }
});

// ---------- Validation helper ----------

function isValidDate(str) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(str)) {
    return false;
  }

  const d = new Date(`${str}T00:00:00Z`);

  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === str;
}

function validateTransaction(body) {
  const errors = [];

  const { amount, category_id, description, transaction_date } = body;

  // Amount validation
  const amountStr = String(amount ?? "").trim();

  if (!/^\d+(\.\d{1,2})?$/.test(amountStr)) {
    errors.push("amount must be a number with up to 2 decimal places");
  } else if (Number(amountStr) <= 0) {
    errors.push("amount must be greater than 0");
  } else if (Number(amountStr) > 9999999999.99) {
    errors.push("amount is too large");
  }

  // Category ID validation
  if (!/^[1-9]\d*$/.test(String(category_id ?? ""))) {
    errors.push("category_id must be a positive integer");
  }

  // Date validation
  if (typeof transaction_date !== "string" || !isValidDate(transaction_date)) {
    errors.push("transaction_date must be a valid date in YYYY-MM-DD format");
  } else {
    const today = new Date();

    const todayString = [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, "0"),
      String(today.getDate()).padStart(2, "0"),
    ].join("-");

    if (transaction_date > todayString) {
      errors.push("Transaction date cannot be in the future");
    }
  }

  // Description validation
  let cleanDescription = null;

  if (description !== undefined && description !== null) {
    if (typeof description !== "string") {
      errors.push("description must be a string");
    } else {
      cleanDescription = description.trim() || null;

      if (cleanDescription && cleanDescription.length > 255) {
        errors.push("description must be 255 characters or fewer");
      }
    }
  }

  return {
    errors,
    data: {
      amount: amountStr,
      category_id: Number(category_id),
      description: cleanDescription,
      transaction_date,
    },
  };
}

// ---------- POST /api/transactions ----------

app.post("/api/transactions", async (req, res) => {
  try {
    const { errors, data } = validateTransaction(req.body || {});

    if (errors.length > 0) {
      return res.status(400).json({ errors });
    }

    // Check whether the category exists
    const [categories] = await pool.query(
      "SELECT category_id FROM categories WHERE category_id = ?",
      [data.category_id],
    );

    if (categories.length === 0) {
      return res.status(400).json({
        errors: ["category_id does not exist"],
      });
    }

    // Insert transaction
    const [result] = await pool.query(
      `INSERT INTO transactions
            (amount, category_id, description, transaction_date)
            VALUES (?, ?, ?, ?)`,
      [data.amount, data.category_id, data.description, data.transaction_date],
    );

    // Retrieve the newly created transaction
    const [rows] = await pool.query(
      `SELECT t.transaction_id, t.amount,
                    t.description, t.transaction_date,
                    c.category_name, c.type
             FROM transactions t
             JOIN categories c
             ON t.category_id = c.category_id
             WHERE t.transaction_id = ?`,
      [result.insertId],
    );

    res.status(201).json(rows[0]);
  } catch (err) {
    console.error(err);

    if (err.code === "ER_NO_REFERENCED_ROW_2") {
      return res.status(400).json({
        errors: ["category_id does not exist"],
      });
    }

    res.status(500).json({
      error: "Failed to add transaction",
    });
  }
});

// ---------- Helpers ----------
function parseId(value) {
  if (!/^[1-9]\d*$/.test(String(value))) {
    return null;
  }

  const id = Number(value);

  return Number.isSafeInteger(id) ? id : null;
}

async function getTransactionById(id) {
  const [rows] = await pool.query(
    `SELECT t.transaction_id, t.amount, t.description, t.transaction_date,
            c.category_name, c.type
     FROM transactions t
     JOIN categories c ON t.category_id = c.category_id
     WHERE t.transaction_id = ?`,
    [id],
  );
  return rows[0] || null;
}

// ---------- PUT /api/transactions/:id ----------
app.put("/api/transactions/:id", async (req, res) => {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return res
        .status(400)
        .json({ errors: ["id must be a positive integer"] });
    }

    const { errors, data } = validateTransaction(req.body || {});
    if (errors.length > 0) {
      return res.status(400).json({ errors });
    }

    if (!(await getTransactionById(id))) {
      return res.status(404).json({ error: "Transaction not found" });
    }

    const [categories] = await pool.query(
      "SELECT category_id FROM categories WHERE category_id = ?",
      [data.category_id],
    );
    if (categories.length === 0) {
      return res.status(400).json({ errors: ["category_id does not exist"] });
    }

    await pool.query(
      `UPDATE transactions
       SET amount = ?, category_id = ?, description = ?, transaction_date = ?
       WHERE transaction_id = ?`,
      [
        data.amount,
        data.category_id,
        data.description,
        data.transaction_date,
        id,
      ],
    );

    res.json(await getTransactionById(id));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to update transaction" });
  }
});

// ---------- DELETE /api/transactions/:id ----------
app.delete("/api/transactions/:id", async (req, res) => {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return res
        .status(400)
        .json({ errors: ["id must be a positive integer"] });
    }

    const [result] = await pool.query(
      "DELETE FROM transactions WHERE transaction_id = ?",
      [id],
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Transaction not found" });
    }

    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to delete transaction" });
  }
});
// ---------- Helpers ----------
function parseMonthYear(month, year) {
  const m = /^(?:[1-9]|1[0-2])$/.test(String(month)) ? Number(month) : null;

  const y =
    /^\d{4}$/.test(String(year)) && Number(year) >= 1000 && Number(year) <= 9998
      ? Number(year)
      : null;

  return m && y ? { month: m, year: y } : null;
}

function monthRange(month, year) {
  const pad = (n) => String(n).padStart(2, "0");
  const next = month === 12 ? { y: year + 1, m: 1 } : { y: year, m: month + 1 };
  return {
    start: `${year}-${pad(month)}-01`,
    end: `${next.y}-${pad(next.m)}-01`,
  };
}

// ---------- GET /api/categories ----------
// Optional: ?type=income or ?type=expense
app.get("/api/categories", async (req, res) => {
  try {
    const { type } = req.query;
    if (type !== undefined && !["income", "expense"].includes(type)) {
      return res
        .status(400)
        .json({ errors: ["type must be 'income' or 'expense'"] });
    }
    const [rows] = type
      ? await pool.query(
          "SELECT category_id, category_name, type FROM categories WHERE type = ? ORDER BY category_name",
          [type],
        )
      : await pool.query(
          "SELECT category_id, category_name, type FROM categories ORDER BY type, category_name",
        );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to load categories" });
  }
});

// ---------- GET /api/budgets?month=10&year=2026 ----------
app.get("/api/budgets", async (req, res) => {
  try {
    const period = parseMonthYear(req.query.month, req.query.year);
    if (!period) {
      return res.status(400).json({
        errors: ["month (1-12) and year (YYYY) are required and must be valid"],
      });
    }
    const { start, end } = monthRange(period.month, period.year);

    const [rows] = await pool.query(
      `SELECT b.budget_id, b.category_id, c.category_name, b.monthly_limit,
              COALESCE(SUM(t.amount), 0) AS spent
       FROM budgets b
       JOIN categories c ON b.category_id = c.category_id
       LEFT JOIN transactions t
              ON t.category_id = b.category_id
             AND t.transaction_date >= ? AND t.transaction_date < ?
       WHERE b.month = ? AND b.year = ?
       GROUP BY b.budget_id, b.category_id, c.category_name, b.monthly_limit
       ORDER BY c.category_name`,
      [start, end, period.month, period.year],
    );

    const budgets = rows.map((r) => {
      const limit = Number(r.monthly_limit);
      const spent = Number(r.spent);
      const percentUsed = Number(((spent / limit) * 100).toFixed(1));
      return {
        budget_id: r.budget_id,
        category_id: r.category_id,
        category: r.category_name,
        monthly_limit: limit,
        spent,
        remaining: Number((limit - spent).toFixed(2)),
        percent_used: percentUsed,
        status: spent > limit ? "over" : percentUsed >= 80 ? "warning" : "ok",
      };
    });

    res.json({ period, budgets });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to load budgets" });
  }
});

// ---------- PUT /api/budgets (set or update) ----------
// Body: { category_id, monthly_limit, month, year }
app.put("/api/budgets", async (req, res) => {
  try {
    const { category_id, monthly_limit, month, year } = req.body || {};
    const errors = [];

    const limitStr = String(monthly_limit ?? "").trim();
    if (!/^\d+(\.\d{1,2})?$/.test(limitStr)) {
      errors.push("monthly_limit must be a number with up to 2 decimal places");
    } else if (parseFloat(limitStr) <= 0) {
      errors.push("monthly_limit must be greater than 0");
    } else if (Number(limitStr) > 9999999999.99) {
      errors.push("monthly_limit is too large");
    }

    const categoryId = parseId(category_id);
    if (!categoryId) errors.push("category_id must be a positive integer");

    const period = parseMonthYear(month, year);
    if (!period) errors.push("month (1-12) and year (YYYY) must be valid");

    if (errors.length > 0) return res.status(400).json({ errors });

    // Budgets only make sense for expense categories
    const [cats] = await pool.query(
      "SELECT type FROM categories WHERE category_id = ?",
      [categoryId],
    );
    if (cats.length === 0) {
      return res.status(400).json({ errors: ["category_id does not exist"] });
    }
    if (cats[0].type !== "expense") {
      return res
        .status(400)
        .json({ errors: ["budgets can only be set for expense categories"] });
    }

    // The UNIQUE (category_id, month, year) key makes this an upsert
    await pool.query(
      `INSERT INTO budgets (category_id, monthly_limit, month, year)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE monthly_limit = VALUES(monthly_limit)`,
      [categoryId, limitStr, period.month, period.year],
    );

    const [rows] = await pool.query(
      `SELECT b.budget_id, b.category_id, c.category_name AS category,
              b.monthly_limit, b.month, b.year
       FROM budgets b
       JOIN categories c ON b.category_id = c.category_id
       WHERE b.category_id = ? AND b.month = ? AND b.year = ?`,
      [categoryId, period.month, period.year],
    );

    res.json({ ...rows[0], monthly_limit: Number(rows[0].monthly_limit) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to save budget" });
  }
});

// ---------- DELETE /api/budgets/:id ----------
app.delete("/api/budgets/:id", async (req, res) => {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return res
        .status(400)
        .json({ errors: ["id must be a positive integer"] });
    }
    const [result] = await pool.query(
      "DELETE FROM budgets WHERE budget_id = ?",
      [id],
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Budget not found" });
    }
    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to delete budget" });
  }
});
// ---------- GET /api/dashboard/summary ----------
// Optional query params: ?month=10&year=2026
app.get("/api/dashboard/summary", async (req, res) => {
  try {
    const { month, year } = req.query;

    let monthNum = null;
    let yearNum = null;
    let where = "";
    let params = [];

    if (year !== undefined) {
      if (!/^\d{4}$/.test(String(year))) {
        return res.status(400).json({
          errors: ["year must be a valid 4-digit year"],
        });
      }

      yearNum = Number(year);

      if (yearNum < 1000 || yearNum > 9998) {
        return res.status(400).json({
          errors: ["year must be between 1000 and 9998"],
        });
      }

      let start;
      let end;

      if (month !== undefined) {
        monthNum = /^(?:[1-9]|1[0-2])$/.test(String(month))
          ? Number(month)
          : null;

        if (!monthNum) {
          return res.status(400).json({
            errors: ["month must be between 1 and 12"],
          });
        }

        start = `${yearNum}-${String(monthNum).padStart(2, "0")}-01`;

        const nextMonth = monthNum === 12 ? 1 : monthNum + 1;
        const nextYear = monthNum === 12 ? yearNum + 1 : yearNum;

        end = `${nextYear}-${String(nextMonth).padStart(2, "0")}-01`;
      } else {
        start = `${yearNum}-01-01`;
        end = `${yearNum + 1}-01-01`;
      }

      where = "WHERE t.transaction_date >= ? AND t.transaction_date < ?";
      params = [start, end];
    } else if (month !== undefined) {
      return res.status(400).json({
        errors: ["year is required when month is provided"],
      });
    }
    // 1. Totals
    const [totalsRows] = await pool.query(
      `SELECT
         COALESCE(SUM(CASE WHEN c.type = 'income'  THEN t.amount END), 0) AS total_income,
         COALESCE(SUM(CASE WHEN c.type = 'expense' THEN t.amount END), 0) AS total_expenses
       FROM transactions t
       JOIN categories c ON t.category_id = c.category_id
       ${where}`,
      params,
    );
    const totalIncome = Number(totalsRows[0].total_income);
    const totalExpenses = Number(totalsRows[0].total_expenses);

    // 2. Monthly breakdown (always across the filtered range, one row per month)
    const [monthlyRows] = await pool.query(
      `SELECT
         DATE_FORMAT(t.transaction_date, '%Y-%m') AS month,
         COALESCE(SUM(CASE WHEN c.type = 'income'  THEN t.amount END), 0) AS income,
         COALESCE(SUM(CASE WHEN c.type = 'expense' THEN t.amount END), 0) AS expenses
       FROM transactions t
       JOIN categories c ON t.category_id = c.category_id
       ${where}
       GROUP BY month
       ORDER BY month`,
      params,
    );

    // 3. Expense breakdown by category
    const [categoryRows] = await pool.query(
      `SELECT c.category_name, SUM(t.amount) AS total
       FROM transactions t
       JOIN categories c ON t.category_id = c.category_id
       ${where ? where + " AND c.type = 'expense'" : "WHERE c.type = 'expense'"}
       GROUP BY c.category_id, c.category_name
       ORDER BY total DESC`,
      params,
    );

    res.json({
      period: yearNum
        ? monthNum
          ? { month: monthNum, year: yearNum }
          : { year: yearNum }
        : "all",

      total_income: totalIncome,
      total_expenses: totalExpenses,
      balance: Number((totalIncome - totalExpenses).toFixed(2)),

      monthly: monthlyRows.map((r) => ({
        month: r.month,
        income: Number(r.income),
        expenses: Number(r.expenses),
      })),

      expenses_by_category: categoryRows.map((r) => ({
        category: r.category_name,
        total: Number(r.total),
      })),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: "Failed to load dashboard summary",
    });
  }
});
app.get("/api/analytics/daily", async (req, res) => {
  try {
    const { month, year } = req.query;

    if (!month || !year) {
      return res.status(400).json({
        error: "Month and year are required",
      });
    }

    const monthNum = Number(month);
    const yearNum = Number(year);

    if (
      !Number.isInteger(monthNum) ||
      monthNum < 1 ||
      monthNum > 12 ||
      !Number.isInteger(yearNum) ||
      yearNum < 2000 ||
      yearNum > 2100
    ) {
      return res.status(400).json({
        error: "Invalid month or year",
      });
    }

    const startDate = `${yearNum}-${String(monthNum).padStart(2, "0")}-01`;

    const [rows] = await pool.query(
      `
      SELECT
        DAY(t.transaction_date) AS day,
        SUM(CASE WHEN c.type = 'income' THEN t.amount ELSE 0 END) AS income,
        SUM(CASE WHEN c.type = 'expense' THEN t.amount ELSE 0 END) AS expenses
      FROM transactions t
      JOIN categories c ON t.category_id = c.category_id
      WHERE t.transaction_date >= ?
        AND t.transaction_date < DATE_ADD(?, INTERVAL 1 MONTH)
      GROUP BY DAY(t.transaction_date)
      ORDER BY day
    `,
      [startDate, startDate],
    );

    res.json(rows);
  } catch (error) {
    console.error("Daily analytics error:", error);
    res.status(500).json({
      error: "Failed to fetch daily analytics",
    });
  }
});
