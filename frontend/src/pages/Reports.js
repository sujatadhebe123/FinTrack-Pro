
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../config/api";
import "./Reports.css";

const Reports = () => {
  const navigate = useNavigate();

  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchReports = async () => {
      try {
        setLoading(true);
        setError("");

        const token = localStorage.getItem("token");

        const response = await fetch(`${API}/api/expenses`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load reports");
        }

        setTransactions(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error(err);
        setError(err.message || "Something went wrong");
      } finally {
        setLoading(false);
      }
    };

    fetchReports();
  }, []);

  const incomeTransactions = transactions.filter(
    (item) => item.category?.toLowerCase() === "credit"
  );

  const expenseTransactions = transactions.filter(
    (item) => item.category?.toLowerCase() === "debit"
  );

  const totalIncome = incomeTransactions.reduce(
    (sum, item) => sum + Number(item.amount || 0),
    0
  );

  const totalExpense = expenseTransactions.reduce(
    (sum, item) => sum + Number(item.amount || 0),
    0
  );

  const balance = totalIncome - totalExpense;

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);

  // Last six months
  const monthlyData = [];

  for (let i = 5; i >= 0; i--) {
    const date = new Date();
    date.setDate(1);
    date.setHours(0, 0, 0, 0);
    date.setMonth(date.getMonth() - i);

    const year = date.getFullYear();
    const month = date.getMonth();

    const monthTransactions = transactions.filter((item) => {
      const transactionDate = new Date(item.date);

      return (
        transactionDate.getFullYear() === year &&
        transactionDate.getMonth() === month
      );
    });

    const income = monthTransactions
      .filter((item) => item.category?.toLowerCase() === "credit")
      .reduce((sum, item) => sum + Number(item.amount || 0), 0);

    const expense = monthTransactions
      .filter((item) => item.category?.toLowerCase() === "debit")
      .reduce((sum, item) => sum + Number(item.amount || 0), 0);

    monthlyData.push({
      month: date.toLocaleDateString("en-IN", { month: "short" }),
      income,
      expense,
    });
  }

  const chartMaximum = Math.max(
    ...monthlyData.map((item) => Math.max(item.income, item.expense)),
    1
  );

  const currentMonth = monthlyData[monthlyData.length - 1];

  const savingsRate =
    totalIncome > 0
      ? ((balance / totalIncome) * 100).toFixed(1)
      : "0.0";

  const highestExpenseMonth = monthlyData.reduce(
    (highest, item) =>
      item.expense > highest.expense ? item : highest,
    monthlyData[0]
  );

  if (loading) {
    return (
      <div className="reports-loading">
        <div className="reports-spinner"></div>
        <p>Preparing your financial reports...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="reports-loading">
        <h2>Unable to load reports</h2>
        <p>{error}</p>
        <button onClick={() => window.location.reload()}>
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="reports-page">

      {/* Header */}
      <header className="reports-header">
        <div className="reports-brand">
          <span className="reports-logo">F</span>
          <span>FinTrack</span>
        </div>

        <button
          className="reports-dashboard-btn"
          onClick={() => navigate("/")}
        >
          ← Dashboard
        </button>
      </header>

      <main className="reports-container">

        {/* Page title */}
        <div className="reports-title">
          <div>
            <span className="reports-eyebrow">
              FINANCIAL ANALYTICS
            </span>
            <h1>Reports & Insights</h1>
            <p>
              Understand your income, expenses and financial health.
            </p>
          </div>

          <button
            className="reports-transaction-btn"
            onClick={() => navigate("/transactions")}
          >
            View Transactions →
          </button>
        </div>

        {/* Summary cards */}
        <section className="reports-summary">

          <div className="report-card income-card">
            <div className="report-card-top">
              <span>Total Income</span>
              <span className="report-icon income-icon">↗</span>
            </div>
            <h2>{formatCurrency(totalIncome)}</h2>
            <p>All recorded income</p>
          </div>

          <div className="report-card expense-card">
            <div className="report-card-top">
              <span>Total Expenses</span>
              <span className="report-icon expense-icon">↙</span>
            </div>
            <h2>{formatCurrency(totalExpense)}</h2>
            <p>All recorded expenses</p>
          </div>

          <div className="report-card balance-card">
            <div className="report-card-top">
              <span>Net Balance</span>
              <span className="report-icon balance-icon">₹</span>
            </div>
            <h2>{formatCurrency(balance)}</h2>
            <p>Income minus expenses</p>
          </div>

          <div className="report-card savings-card">
            <div className="report-card-top">
              <span>Net Savings Rate</span>
              <span className="report-icon savings-icon">%</span>
            </div>
            <h2>{savingsRate}%</h2>
            <p>Net balance as a share of income</p>
          </div>

        </section>

        {/* Charts */}
        <section className="reports-chart-grid">

          <div className="reports-panel monthly-panel">
            <div className="reports-panel-heading">
              <div>
                <h2>Monthly Overview</h2>
                <p>Income vs expenses · Last 6 months</p>
              </div>
              <span className="chart-badge">6 Months</span>
            </div>

            <div className="chart-legend">
              <span><i className="legend-income"></i> Income</span>
              <span><i className="legend-expense"></i> Expenses</span>
            </div>

            <div className="monthly-chart">
              {monthlyData.map((item, index) => (
                <div className="chart-month" key={index}>
                  <div className="chart-bars">

                    <div
                      className="chart-bar income-bar"
                      style={{
                        height: `${Math.max(
                          (item.income / chartMaximum) * 180,
                          item.income > 0 ? 5 : 0
                        )}px`,
                      }}
                      title={`Income: ${formatCurrency(item.income)}`}
                    ></div>

                    <div
                      className="chart-bar expense-bar"
                      style={{
                        height: `${Math.max(
                          (item.expense / chartMaximum) * 180,
                          item.expense > 0 ? 5 : 0
                        )}px`,
                      }}
                      title={`Expenses: ${formatCurrency(item.expense)}`}
                    ></div>

                  </div>
                  <span>{item.month}</span>
                </div>
              ))}
            </div>

            <div className="chart-note">
              <span>●</span> Monthly amounts are calculated from saved transactions.
            </div>
          </div>

          {/* Current month */}
          <div className="reports-panel current-panel">
            <div className="reports-panel-heading">
              <div>
                <h2>This Month</h2>
                <p>Your current monthly summary</p>
              </div>
              <span className="current-icon">◷</span>
            </div>

            <div className="current-stat">
              <span>Income</span>
              <strong className="income-text">
                +{formatCurrency(currentMonth.income)}
              </strong>
            </div>

            <div className="current-stat">
              <span>Expenses</span>
              <strong className="expense-text">
                -{formatCurrency(currentMonth.expense)}
              </strong>
            </div>

            <div className="current-divider"></div>

            <div className="current-total">
              <span>Net Balance</span>
              <h2>
                {formatCurrency(
                  currentMonth.income - currentMonth.expense
                )}
              </h2>
            </div>
          </div>

        </section>

        {/* Insights */}
        <section className="reports-insights">
          <div className="reports-panel insights-panel">
            <div className="reports-panel-heading">
              <div>
                <h2>Financial Insights</h2>
                <p>Observations based on your recorded transactions</p>
              </div>
              <span className="insight-icon">✦</span>
            </div>

            <div className="insight-list">

              <div className="insight-item">
                <span className="insight-symbol green-symbol">↗</span>
                <div>
                  <h3>Your total income</h3>
                  <p>
                    You have recorded {incomeTransactions.length} income
                    transactions worth {formatCurrency(totalIncome)}.
                  </p>
                </div>
              </div>

              <div className="insight-item">
                <span className="insight-symbol red-symbol">↙</span>
                <div>
                  <h3>Your spending</h3>
                  <p>
                    You have recorded {expenseTransactions.length} expense
                    transactions worth {formatCurrency(totalExpense)}.
                  </p>
                </div>
              </div>

              <div className="insight-item">
                <span className="insight-symbol blue-symbol">₹</span>
                <div>
                  <h3>Your financial position</h3>
                  <p>
                    {balance >= 0
                      ? `Your recorded income exceeds expenses by ${formatCurrency(balance)}.`
                      : `Your recorded expenses exceed income by ${formatCurrency(Math.abs(balance))}.`}
                  </p>
                </div>
              </div>

              <div className="insight-item">
                <span className="insight-symbol purple-symbol">★</span>
                <div>
                  <h3>Highest spending month</h3>
                  <p>
                    {highestExpenseMonth.expense > 0
                      ? `${highestExpenseMonth.month} has the highest expenses among the displayed six months: ${formatCurrency(highestExpenseMonth.expense)}.`
                      : "No expenses recorded in the displayed six months."}
                  </p>
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="reports-footer">
          FinTrack · Your finances, organized in one place.
        </footer>

      </main>
    </div>
  );
};

export default Reports;