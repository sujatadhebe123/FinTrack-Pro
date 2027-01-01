
import API from "../config/api";
import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./Transactions.css";

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const formatDate = (value) => {
  if (!value) return "Date unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const Transactions = () => {
  const navigate = useNavigate();

  const [transactions, setTransactions] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState("newest");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        setLoading(true);
        setError("");

        const res = await axios.get(`${API}/api/expenses`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        });

        setTransactions(
          Array.isArray(res.data) ? res.data : []
        );
      } catch (err) {
        console.error("Transaction error:", err);
        setError(
          err.response?.data?.message ||
          "Unable to load transactions. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchTransactions();
  }, []);

  const totalIncome = transactions
    .filter((item) => item.category === "credit")
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);

  const totalExpenses = transactions
    .filter((item) => item.category === "debit")
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);

  const balance = totalIncome - totalExpenses;

  const filteredTransactions = useMemo(() => {
    let result = [...transactions];

    if (filter !== "all") {
      result = result.filter((item) => item.category === filter);
    }

    if (search.trim()) {
      const query = search.toLowerCase();

      result = result.filter((item) =>
        (item.title || "").toLowerCase().includes(query)
      );
    }

    result.sort((a, b) => {
      const dateA = new Date(a.date || a.createdAt || 0);
      const dateB = new Date(b.date || b.createdAt || 0);

      return sort === "newest"
        ? dateB - dateA
        : dateA - dateB;
    });

    return result;
  }, [transactions, filter, search, sort]);

  return (
    <div className="txn-page">

      {/* Top navigation */}
      <header className="txn-topbar">
        <div className="txn-brand">
          <div className="txn-brand-icon">F</div>
          <span>fintrack<span>.</span></span>
        </div>

        <nav className="txn-nav">
          <button onClick={() => navigate("/")}>
            Overview
          </button>

          <button className="txn-nav-active">
            Transactions
          </button>

          <button onClick={() => navigate("/reports")}>
            Reports
          </button>
        </nav>

        <button
          className="txn-back-btn"
          onClick={() => navigate("/")}
        >
          ← Dashboard
        </button>
      </header>

      <main className="txn-content">

        {/* Page heading */}
        <section className="txn-heading">
          <div>
            <span className="txn-eyebrow">
              FINANCIAL MANAGEMENT
            </span>

            <h1>Transactions</h1>

            <p>
              Keep track of every rupee coming in and going out.
            </p>
          </div>

          <div className="txn-heading-actions">
            <button
              className="txn-income-btn"
              onClick={() => navigate("/credit")}
            >
              + Add Income
            </button>

            <button
              className="txn-expense-btn"
              onClick={() => navigate("/debit")}
            >
              + Add Expense
            </button>
          </div>
        </section>

        {/* Summary cards */}
        <section className="txn-summary-grid">

          <article className="txn-summary-card">
            <div className="txn-card-icon purple">₹</div>
            <span>Total Transactions</span>
            <h2>{transactions.length}</h2>
            <p>All recorded transactions</p>
          </article>

          <article className="txn-summary-card">
            <div className="txn-card-icon green">↙</div>
            <span>Total Income</span>
            <h2>{money(totalIncome)}</h2>
            <p>Money received</p>
          </article>

          <article className="txn-summary-card">
            <div className="txn-card-icon orange">↗</div>
            <span>Total Expenses</span>
            <h2>{money(totalExpenses)}</h2>
            <p>Money spent</p>
          </article>

          <article className="txn-summary-card">
            <div className="txn-card-icon blue">◈</div>
            <span>Net Balance</span>
            <h2>{money(balance)}</h2>
            <p>Income minus expenses</p>
          </article>

        </section>

        {/* Transaction table */}
        <section className="txn-table-panel">

          <div className="txn-table-heading">
            <div>
              <h2>Transaction History</h2>
              <p>View and manage your financial activity.</p>
            </div>

            <span className="txn-count">
              {filteredTransactions.length} records
            </span>
          </div>

          {/* Search and filters */}
          <div className="txn-toolbar">

            <div className="txn-search">
              <span>⌕</span>

              <input
                type="text"
                placeholder="Search transactions..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="txn-filters">

              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                <option value="all">All Transactions</option>
                <option value="credit">Income</option>
                <option value="debit">Expenses</option>
              </select>

              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
              </select>

            </div>
          </div>

          {/* Data table */}
          {loading ? (

            <div className="txn-message">
              Loading your transactions...
            </div>

          ) : error ? (

            <div className="txn-message txn-error">
              {error}
            </div>

          ) : filteredTransactions.length === 0 ? (

            <div className="txn-empty">
              <div className="txn-empty-icon">◌</div>
              <h3>No transactions found</h3>
              <p>
                Try changing your search or add a new transaction.
              </p>
            </div>

          ) : (

            <div className="txn-table-scroll">

              <table className="txn-table">

                <thead>
                  <tr>
                    <th>TRANSACTION</th>
                    <th>DATE</th>
                    <th>CATEGORY</th>
                    <th>TYPE</th>
                    <th className="txn-amount-heading">
                      AMOUNT
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {filteredTransactions.map((item) => {

                    const isIncome = item.category === "credit";

                    return (
                      <tr key={item._id}>

                        <td>
                          <div className="txn-name-cell">

                            <div
                              className={`txn-type-icon ${
                                isIncome ? "income" : "expense"
                              }`}
                            >
                              {isIncome ? "↙" : "↗"}
                            </div>

                            <div>
                              <strong>
                                {item.title || "Untitled transaction"}
                              </strong>

                              <span>
                                Transaction ID: {item._id?.slice(-6) || "N/A"}
                              </span>
                            </div>

                          </div>
                        </td>

                        <td className="txn-date-cell">
                          {formatDate(item.date || item.createdAt)}
                        </td>

                        <td>
                          <span className="txn-category">
                            {item.title || "General"}
                          </span>
                        </td>

                        <td>
                          <span
                            className={`txn-type-label ${
                              isIncome ? "income" : "expense"
                            }`}
                          >
                            <i />
                            {isIncome ? "Income" : "Expense"}
                          </span>
                        </td>

                        <td
                          className={`txn-amount ${
                            isIncome ? "income" : "expense"
                          }`}
                        >
                          {isIncome ? "+" : "−"}
                          {money(item.amount)}
                        </td>

                      </tr>
                    );
                  })}
                </tbody>

              </table>

            </div>

          )}

        </section>

        <footer className="txn-footer">
          <span>© {new Date().getFullYear()} FinTrack</span>
          <span>Make every rupee count.</span>
        </footer>

      </main>
    </div>
  );
};

export default Transactions;