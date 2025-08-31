// src/pages/MyPayroll.jsx
import React, { useState } from "react";
import api from "../api/axios";

export default function MyPayroll() {
  const [year, setYear] = useState(new Date().getFullYear());
  const [month, setMonth] = useState(new Date().getMonth() + 1); // 1-12
  const [payroll, setPayroll] = useState(null);
  const [error, setError] = useState("");

  async function fetchPayroll() {
    setError("");
    setPayroll(null);
    try {
      const res = await api.get(`/payroll/my/${year}/${month}`);
      setPayroll(res.data);
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data ||
        "Unable to fetch payroll";
      setError(String(msg));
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
            className="form-control"
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
          />
        </div>
        <div className="col-md-3">
          <label>Month</label>
          <input
            type="number"
            className="form-control"
            min="1"
            max="12"
            value={month}
            onChange={(e) => setMonth(Number(e.target.value))}
          />
        </div>
        <div className="col-md-3 d-flex align-items-end">
          <button className="btn btn-primary" onClick={fetchPayroll}>
            View
          </button>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {payroll && (
        <div className="card">
          <div className="card-body">
            <h5>Salary Slip</h5>
            <p>
              <strong>Employee:</strong> {payroll.employee?.name || "-"}
            </p>
            <p>
              <strong>Period:</strong> {payroll.payrollRun?.year}-{String(payroll.payrollRun?.month).padStart(2,"0")}
            </p>
            <p>
              <strong>Gross:</strong> {payroll.grossAmount}
            </p>
            <p>
              <strong>Deductions:</strong> {payroll.totalDeductions}
            </p>
            <p>
              <strong>Net Pay:</strong> {payroll.netPay}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
