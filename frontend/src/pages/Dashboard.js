
import API from "../config/api";
import React, { useEffect, useMemo, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import axios from "axios";
import "./Dashboard.css";

const API_URL = `${API}/api/expenses`;

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const shortDate = (value) =>
  new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
  });

function Icon({ name }) {
  const common = {
    width: 19,
    height: 19,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round",
    strokeLinejoin: "round",
  };

  const paths = {
    grid: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
      </>
    ),
    wallet: (
      <>
        <rect x="3" y="5" width="18" height="15" rx="2.5" />
        <path d="M3 9h18M16 15h2" />
        <path d="M6 5V3h11" />
      </>
    ),
    chart: (
      <>
        <path d="M4 19V5M4 19h17" />
        <path d="m7 15 4-4 3 2 5-6" />
      </>
    ),
    plus: (
      <>
        <path d="M12 5v14M5 12h14" />
      </>
    ),
    arrow: (
      <>
        <path d="M7 17 17 7M7 7h10v10" />
      </>
    ),
    logout: (
      <>
        <path d="M10 17l5-5-5-5M15 12H3" />
        <path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" />
      </>
    ),
    bell: (
      <>
        <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" />
      </>
    ),
    search: (
      <>
        <circle cx="10.8" cy="10.8" r="6.8" />
        <path d="m16 16 5 5" />
      </>
    ),
  };

  return <svg {...common}>{paths[name] || paths.grid}</svg>;
}

const Dashboard = ({ user, onLogout }) => {
  const navigate = useNavigate();

  const [summary, setSummary] = useState({
    credit: 0,
    debit: 0,
    balance: 0,
  });

  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState("month");

  const savedUser = JSON.parse(localStorage.getItem("user") || "null");
  const displayName = user?.name || savedUser?.name || "there";

  // Fetch dashboard data
  useEffect(() => {
    const token = localStorage.getItem("token");

    const headers = {
      Authorization: `Bearer ${token}`,
    };

    Promise.all([
      axios.get(`${API_URL}/summary`, { headers }),
      axios.get(API_URL, { headers }),
    ])
      .then(([summaryRes, transactionRes]) => {
        setSummary(summaryRes.data);

        setTransactions(
          Array.isArray(transactionRes.data)
            ? transactionRes.data
            : []
        );
      })
      .catch((error) => {
        console.error(
          "Dashboard data error:",
          error.response?.data || error.message
        );
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  // Filter transactions by selected period
  const monthTransactions = useMemo(() => {
    const now = new Date();

    return transactions.filter((item) => {
      const date = new Date(item.date || item.createdAt);

      if (Number.isNaN(date.getTime())) return false;

      if (range === "all") return true;

      if (range === "week") {
        const weekAgo = new Date();
        weekAgo.setDate(now.getDate() - 7);

        return date >= weekAgo && date <= now;
      }

      return (
        date.getMonth() === now.getMonth() &&
        date.getFullYear() === now.getFullYear()
      );
    });
  }, [transactions, range]);

  // Calculate income and expenses
  const periodIncome = monthTransactions
    .filter((t) => t.category === "credit")
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);

  const periodExpense = monthTransactions
    .filter((t) => t.category === "debit")
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);

  const expenseItems = monthTransactions.filter(
    (t) => t.category === "debit"
  );

  // Spending breakdown
  const categoryGroups = expenseItems.reduce((groups, item) => {
    const key = item.title || "Other expenses";

    groups[key] = (groups[key] || 0) + Number(item.amount || 0);

    return groups;
  }, {});

  const categories = Object.entries(categoryGroups)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4);

  const maxCategory = Math.max(
    ...categories.map((item) => item[1]),
    1
  );

  // Recent transactions
  const recent = [...transactions]
    .sort(
      (a, b) =>
        new Date(b.date || b.createdAt) -
        new Date(a.date || a.createdAt)
    )
    .slice(0, 5);

  const savingsRate =
    periodIncome > 0
      ? Math.max(
          0,
          Math.round(
            ((periodIncome - periodExpense) / periodIncome) * 100
          )
        )
      : 0;

  // Logout
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    onLogout?.();
  };

  return (
    <div className="fin-app">

      {/* Sidebar */}
      <aside className="fin-sidebar">

        <div className="fin-brand">
          <div className="fin-brand-mark">F</div>
          <span>
            fintrack<span className="brand-dot">.</span>
          </span>
        </div>

        <div className="fin-nav-label">WORKSPACE</div>

        <nav className="fin-nav">

          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `fin-nav-link ${isActive ? "active" : ""}`
            }
          >
            <Icon name="grid" /> Overview
          </NavLink>

          <NavLink
  to="/transactions"
  className={({ isActive }) =>
    `fin-nav-link ${isActive ? "active" : ""}`
  }
>
  <Icon name="wallet" /> Transactions
</NavLink>

<NavLink
  to="/reports"
  className={({ isActive }) =>
    `fin-nav-link ${isActive ? "active" : ""}`
  }
>
  <Icon name="chart" /> Reports
</NavLink>
</nav>
        <div className="fin-sidebar-bottom">

          <div className="fin-help-card">
            <div className="help-icon">✦</div>
            <strong>Your money, clearer.</strong>
            <p>
              Small steps today build a stronger tomorrow.
            </p>
          </div>

          <button
            className="fin-nav-link logout-link"
            onClick={logout}
          >
            <Icon name="logout" /> Sign out
          </button>

          <div className="fin-profile">
            <div className="fin-avatar">
              {displayName.charAt(0).toUpperCase()}
            </div>

            <div>
              <strong>{displayName}</strong>
              <span>Personal account</span>
            </div>

            <span className="profile-menu">•••</span>
          </div>

        </div>
      </aside>

      {/* Main content */}
      <main className="fin-main">

        <header className="fin-topbar">

          <div className="breadcrumb">
            Workspace <span>/</span> <strong>Overview</strong>
          </div>

          <div className="topbar-actions">

            <div className="today-label">
              {new Date().toLocaleDateString("en-IN", {
                weekday: "short",
                day: "numeric",
                month: "short",
                year: "numeric",
              })}
            </div>

            <button
              className="icon-button"
              aria-label="Notifications"
            >
              <Icon name="bell" />
              <i />
            </button>

            <div className="top-avatar">
              {displayName.charAt(0).toUpperCase()}
            </div>

          </div>
        </header>

        <section className="fin-content">

          {/* Welcome section */}
          <div className="welcome-row">

            <div>
              <div className="eyebrow">
                YOUR FINANCIAL SNAPSHOT
              </div>

              <h1>
                Good to see you, {displayName.split(" ")[0]}
                <span className="wave"> ✦</span>
              </h1>

              <p>
                Here's what's happening with your money.
              </p>
            </div>

            <div className="welcome-actions">

              <button
                className="secondary-action"
                onClick={() => navigate("/transactions")}
              >
                View transactions <Icon name="arrow" />
              </button>

              <button
                className="primary-action"
                onClick={() => navigate("/debit")}
              >
                <Icon name="plus" /> Add expense
              </button>
              <button
  className="secondary-action"
  onClick={() => navigate("/credit")}
>
  <Icon name="plus" /> Add income
</button>

            </div>
          </div>

          {/* Financial summary cards */}
          <div className="fin-stat-grid">

            <article className="fin-stat-card balance-card">
              <div className="stat-top">
                <span>Total balance</span>
                <span className="stat-icon purple-icon">₹</span>
              </div>

              <div className="stat-value">
                {loading ? "—" : money(summary.balance)}
              </div>

              <div className="stat-foot">
                <span className="trend-pill">↗</span>
                <span>Available across your account</span>
              </div>

              <div className="balance-decoration" />
            </article>

            <article className="fin-stat-card">
              <div className="stat-top">
                <span>Total income</span>
                <span className="stat-icon green-icon">↙</span>
              </div>

              <div className="stat-value">
                {loading ? "—" : money(summary.credit)}
              </div>

              <div className="stat-foot">
                <span className="positive-text">
                  Income received
                </span>
                <span>All time</span>
              </div>
            </article>

            <article className="fin-stat-card">
              <div className="stat-top">
                <span>Total expenses</span>
                <span className="stat-icon orange-icon">↗</span>
              </div>

              <div className="stat-value">
                {loading ? "—" : money(summary.debit)}
              </div>

              <div className="stat-foot">
                <span className="expense-text">Money spent</span>
                <span>All time</span>
              </div>
            </article>

            <article className="fin-stat-card">
              <div className="stat-top">
                <span>Saving rate</span>
                <span className="stat-icon blue-icon">◌</span>
              </div>

              <div className="stat-value">
                {loading ? "—" : `${savingsRate}%`}
              </div>

              <div className="stat-foot">
                <span>Selected period</span>
                <span>
                  {range === "all"
                    ? "All time"
                    : range === "week"
                    ? "Last 7 days"
                    : "This month"}
                </span>
              </div>
            </article>

          </div>

          {/* Analytics section */}
          <div className="fin-section-grid">

            {/* Cash flow */}
            <section className="fin-panel spending-panel">

              <div className="panel-heading">

                <div>
                  <h2>Cash flow</h2>
                  <p>Your income and expenses at a glance</p>
                </div>

                <select
                  className="range-select"
                  value={range}
                  onChange={(e) => setRange(e.target.value)}
                >
                  <option value="month">This month</option>
                  <option value="week">Last 7 days</option>
                  <option value="all">All time</option>
                </select>

              </div>

              <div className="cashflow-summary">

                <div>
                  <span className="legend-dot income-dot" />
                  Income
                  <strong>{money(periodIncome)}</strong>
                </div>

                <div>
                  <span className="legend-dot expense-dot" />
                  Expenses
                  <strong>{money(periodExpense)}</strong>
                </div>

              </div>

              <div className="cashflow-visual">

                <div className="cashflow-bars">

                  <div className="bar-column">

                    <div className="bar-value">
                      {money(periodIncome)}
                    </div>

                    <div className="bar-track">
                      <div
                        className="bar-fill income-fill"
                        style={{
                          height: `${
                            periodIncome
                              ? Math.max(
                                  8,
                                  (periodIncome /
                                    Math.max(
                                      periodIncome,
                                      periodExpense,
                                      1
                                    )) *
                                    100
                                )
                              : 3
                          }%`,
                        }}
                      />
                    </div>

                    <span>Income</span>
                  </div>

                  <div className="bar-column">

                    <div className="bar-value">
                      {money(periodExpense)}
                    </div>

                    <div className="bar-track">
                      <div
                        className="bar-fill expense-fill"
                        style={{
                          height: `${
                            periodExpense
                              ? Math.max(
                                  8,
                                  (periodExpense /
                                    Math.max(
                                      periodIncome,
                                      periodExpense,
                                      1
                                    )) *
                                    100
                                )
                              : 3
                          }%`,
                        }}
                      />
                    </div>

                    <span>Expenses</span>
                  </div>

                </div>

                <div className="cashflow-note">

                  <span className="note-spark">✦</span>

                  <div>

                    <strong>
                      {periodIncome >= periodExpense
                        ? "You're spending within your income."
                        : "Your expenses are higher than income."}
                    </strong>

                    <p>
                      {periodIncome >= periodExpense
                        ? `You have ${money(
                            periodIncome - periodExpense
                          )} left over in this period.`
                        : `Review your spending by ${money(
                            periodExpense - periodIncome
                          )} to get back on track.`}
                    </p>

                  </div>
                </div>

              </div>
            </section>

            {/* Spending breakdown */}
            <section className="fin-panel category-panel">

              <div className="panel-heading">

                <div>
                  <h2>Spending breakdown</h2>
                  <p>Top expense entries · selected period</p>
                </div>

                <span className="panel-menu">•••</span>

              </div>

              {categories.length ? (

                <div className="category-list">

                  {categories.map(([name, amount], index) => (

                    <div className="category-row" key={name}>

                      <div className={`category-symbol cat-${index}`}>
                        {["◈", "⌂", "✦", "◉"][index]}
                      </div>

                      <div className="category-info">

                        <div className="category-name-row">
                          <strong>{name}</strong>
                          <span>{money(amount)}</span>
                        </div>

                        <div className="category-progress">
                          <span
                            className={`cat-fill cat-fill-${index}`}
                            style={{
                              width: `${(amount / maxCategory) * 100}%`,
                            }}
                          />
                        </div>

                      </div>

                    </div>

                  ))}

                </div>

              ) : (

                <div className="empty-state">
                  <div className="empty-icon">◌</div>
                  <strong>No expenses to analyse yet</strong>
                  <span>
                    Add an expense to see your breakdown.
                  </span>
                </div>

              )}

              <button
                className="text-link"
                onClick={() => navigate("/transactions")}
              >
                Explore transactions <span>→</span>
              </button>

            </section>

          </div>

          {/* Recent transactions */}
          <section className="fin-panel recent-panel">

            <div className="panel-heading">

              <div>
                <h2>Recent transactions</h2>
                <p>Your latest money movements</p>
              </div>

              <button
                className="secondary-action small-action"
                onClick={() => navigate("/transactions")}
              >
                See all <Icon name="arrow" />
              </button>

            </div>

            {recent.length ? (

              <div className="transaction-table-wrap">

                <table className="fin-table">

                  <thead>
                    <tr>
                      <th>TRANSACTION</th>
                      <th>DATE</th>
                      <th>TYPE</th>
                      <th className="amount-heading">AMOUNT</th>
                    </tr>
                  </thead>

                  <tbody>

                    {recent.map((item) => (

                      <tr key={item._id}>

                        <td>
                          <div className="transaction-title">

                            <div
                              className={`transaction-symbol ${
                                item.category === "credit"
                                  ? "txn-income"
                                  : "txn-expense"
                              }`}
                            >
                              {item.category === "credit" ? "↙" : "↗"}
                            </div>

                            <strong>
                              {item.title || "Untitled transaction"}
                            </strong>

                          </div>
                        </td>

                        <td className="muted-cell">
                          {shortDate(item.date || item.createdAt)}
                        </td>

                        <td>
                          <span
                            className={`type-chip ${
                              item.category === "credit"
                                ? "income-chip"
                                : "expense-chip"
                            }`}
                          >
                            {item.category === "credit"
                              ? "Income"
                              : "Expense"}
                          </span>
                        </td>

                        <td
                          className={`amount-cell ${
                            item.category === "credit"
                              ? "income-amount"
                              : "expense-amount"
                          }`}
                        >
                          {item.category === "credit" ? "+" : "−"}
                          {money(item.amount)}
                        </td>

                      </tr>

                    ))}

                  </tbody>
                </table>

              </div>

            ) : (

              <div className="empty-table">
                {loading
                  ? "Loading transactions..."
                  : "No transactions yet. Add your first income or expense to get started."}
              </div>

            )}

          </section>

          <footer className="fin-footer">
            <span>© {new Date().getFullYear()} FinTrack</span>
            <span>Make every rupee count.</span>
          </footer>

        </section>
      </main>
    </div>
  );
};

export default Dashboard;
