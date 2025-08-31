// src/pages/MyPayroll.jsx
import React, { useState } from "react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function MyPayroll() {
  const { user } = useAuth();
  const [year, setYear] = useState(new Date().getFullYear());
  const [month, setMonth] = useState(new Date().getMonth() + 1); // 1-12
  const [payroll, setPayroll] = useState(null);
  const [error, setError] = useState("");

  async function fetchPayroll() {
    try {
      const res = await api.get(`/payroll/my/${year}/${month}`, {
        params: { empId: user.id }, // pass employee ID
      });
      setPayroll(res.data);
      setError("");
    } catch (err) {
      setError("No payroll found for this period");
      setPayroll(null);
    }
  }

  return (
    <div className="container mt-4">
      <h3>My Payroll</h3>
      <hr />

      <div className="row mb-3">
        <div className="col-md-3">
          <label>Year</label>
          <input
            type="number"
            value={year}
            className="form-control"
            onChange={(e) => setYear(e.target.value)}
          />
        </div>
        <div className="col-md-3">
          <label>Month</label>
          <input
            type="number"
            value={month}
            min="1"
            max="12"
            className="form-control"
            onChange={(e) => setMonth(e.target.value)}
          />
        </div>
        <div className="col-md-3 d-flex align-items-end">
          <button className="btn btn-primary" onClick={fetchPayroll}>
            View Slip
          </button>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {payroll && (
        <div className="card p-4 shadow-sm">
          <h5>Salary Slip — {month}/{year}</h5>
          <hr />
          <p><strong>Gross Salary:</strong> ₹{payroll.grossSalary}</p>
          <p><strong>Total Deductions:</strong> ₹{payroll.totalDeductions}</p>
          <p><strong>Net Salary:</strong> ₹{payroll.netSalary}</p>
        </div>
      )}
    </div>
  );
}
