-- FinTrack database schema
-- Run with: mysql -u root -p < database/schema.sql

CREATE DATABASE IF NOT EXISTS fintrack;
USE fintrack;

-- 1. Categories: income and expense categories
CREATE TABLE IF NOT EXISTS categories (
    category_id INT PRIMARY KEY AUTO_INCREMENT,
    category_name VARCHAR(50) NOT NULL,
    type ENUM('income', 'expense') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (category_name, type)
);

-- 2. Transactions: individual income and expense entries
CREATE TABLE IF NOT EXISTS transactions (
    transaction_id INT PRIMARY KEY AUTO_INCREMENT,
    category_id INT NOT NULL,
    amount DECIMAL(12,2) NOT NULL,
    description VARCHAR(255),
    transaction_date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id)
        REFERENCES categories(category_id)
        ON DELETE RESTRICT,
    CHECK (amount > 0)
);

-- 3. Budgets: monthly spending limit per expense category
CREATE TABLE IF NOT EXISTS budgets (
    budget_id INT PRIMARY KEY AUTO_INCREMENT,
    category_id INT NOT NULL,
    monthly_limit DECIMAL(12,2) NOT NULL,
    month TINYINT NOT NULL,
    year SMALLINT NOT NULL,
    FOREIGN KEY (category_id)
        REFERENCES categories(category_id)
        ON DELETE RESTRICT,
    CHECK (monthly_limit > 0),
    CHECK (month BETWEEN 1 AND 12),
    UNIQUE (category_id, month, year)
);

-- 4. Default categories (INSERT IGNORE makes re-running safe)
INSERT IGNORE INTO categories (category_name, type) VALUES
('Salary', 'income'),
('Freelancing', 'income'),
('Investments', 'income'),
('Other Income', 'income'),
('Food', 'expense'),
('Transport', 'expense'),
('Shopping', 'expense'),
('Rent', 'expense'),
('Utilities', 'expense'),
('Entertainment', 'expense'),
('Health', 'expense'),
('Education', 'expense');
