
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../config/api";
import "./TransactionForm.css";

const AddDebit = () => {
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSave = async (e) => {
    e.preventDefault();

    if (!amount || !reason.trim() || Number(amount) <= 0) {
      alert("Please enter a valid amount and expense reason.");
      return;
    }

    try {
      setLoading(true);

      const token = localStorage.getItem("token");

      const res = await fetch(`${API}/api/expenses`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: reason.trim(),
          amount: Number(amount),
          category: "debit",
          date: new Date(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message || "Unable to save expense.");
        return;
      }

      alert("Expense saved successfully!");

      setAmount("");
      setReason("");
    } catch (error) {
      console.error(error);
      alert("Server error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="transaction-page debit-theme">
      <div className="transaction-topbar">
        <div className="transaction-brand">
          <span className="brand-symbol">F</span>
          FinTrack
        </div>

        <button
          className="transaction-back"
          onClick={() => navigate("/")}
        >
          ← Dashboard
        </button>
      </div>

      <div className="transaction-content">
        <div className="transaction-intro">
          <span className="transaction-label">MONEY MANAGEMENT</span>
          <h1>Add Expense</h1>
          <p>Track your spending and stay in control of your money.</p>
        </div>

        <div className="transaction-card">
          <div className="transaction-card-heading">
            <div className="transaction-icon">↙</div>
            <div>
              <h2>New Expense</h2>
              <p>Enter your spending details below</p>
            </div>
          </div>

          <form onSubmit={handleSave}>
            <label>EXPENSE AMOUNT</label>

            <div className="amount-field">
              <span>₹</span>
              <input
                type="number"
                placeholder="0.00"
                min="0.01"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />
            </div>

            <label>EXPENSE DESCRIPTION</label>

            <input
              className="transaction-input"
              type="text"
              placeholder="e.g. Food, Shopping, Transport"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              required
            />

            <div className="transaction-info">
              <span>↙</span>
              This amount will be recorded as an expense.
            </div>

            <button
              className="transaction-submit"
              type="submit"
              disabled={loading}
            >
              {loading ? "Saving..." : "Save Expense →"}
            </button>
          </form>

          <button
            className="transaction-cancel"
            onClick={() => navigate("/")}
          >
            Cancel and go back
          </button>
        </div>

        <p className="transaction-footer">
          Your finances, organized in one place.
        </p>
      </div>
    </div>
  );
};

export default AddDebit;
