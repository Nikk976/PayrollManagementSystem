
import React, { useEffect, useState } from "react";
import api from "../api/axios";

export default function PayrollManagement() {
  const [payrolls, setPayrolls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchPayrolls();
  }, []);

  async function fetchPayrolls() {
    setLoading(true);
    try {
      const res = await api.get("/payroll/payroll-runs"); // ✅ backend endpoint
      setPayrolls(res.data);
      setError("");
    } catch (err) {
      console.error(err);
      setError("Failed to load payroll runs");
    } finally {
      setLoading(false);
    }
  }

  async function handleRun() {
    const year = new Date().getFullYear();
    const month = new Date().getMonth() + 1; // JS month is 0-based
    if (!window.confirm(`Run payroll for ${month}/${year}?`)) return;
    try {
      await api.post(`/payroll/runs?year=${year}&month=${month}`); // ✅ backend endpoint
      alert("Payroll run created");
      fetchPayrolls();
    } catch (err) {
      alert("Failed to create payroll run");
    }
  }

  async function handleProcess(id) {
    if (!window.confirm("Process this payroll run?")) return;
    try {
      await api.post(`/payroll/runs/${id}/process`); // ✅ backend endpoint
      alert("Payroll processed");
      fetchPayrolls();
    } catch (err) {
      alert("Failed to process payroll");
    }
  }

  async function handleLock(id) {
    if (!window.confirm("Lock this payroll run? This cannot be undone.")) return;
    try {
      await api.post(`/payroll/runs/${id}/lock`); // ✅ backend endpoint
      alert("Payroll locked");
      fetchPayrolls();
    } catch (err) {
      alert("Failed to lock payroll");
    }
  }

  async function viewItems(id) {
    try {
      const res = await api.get(`/payroll/runs/${id}/items`); // ✅ backend endpoint
      console.log("Payroll items:", res.data);
      alert(`Payroll Run ${id} has ${res.data.length} items. Check console for details.`);
    } catch (err) {
      alert("Failed to fetch payroll items");
    }
  }

  return (
    <div className="container mt-4">
      <h3>Payroll Management</h3>
      <hr />

      <button className="btn btn-primary mb-3" onClick={handleRun}>
        Run Payroll (This Month)
      </button>

      {loading ? (
        <p>Loading...</p>
      ) : error ? (
        <div className="alert alert-danger">{error}</div>
      ) : (
        <table className="table table-bordered">
          <thead>
            <tr>
              <th>ID</th>
              <th>Year</th>
              <th>Month</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {payrolls.map((p) => (
              <tr key={p.id}>
                <td>{p.id}</td>
                <td>{p.year}</td>
                <td>{p.month}</td>
                <td>
                  {p.locked ? (
                    <span className="badge bg-success">Locked</span>
                  ) : (
                    <span className="badge bg-warning">Open</span>
                  )}
                </td>
                <td>
                  <button
                    className="btn btn-sm btn-info me-2"
                    onClick={() => viewItems(p.id)}
                  >
                    View Items
                  </button>
                  {!p.locked && (
                    <>
                      <button
                        className="btn btn-sm btn-secondary me-2"
                        onClick={() => handleProcess(p.id)}
                      >
                        Process
                      </button>
                      <button
                        className="btn btn-sm btn-danger"
                        onClick={() => handleLock(p.id)}
                      >
                        Lock
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
            {payrolls.length === 0 && (
              <tr>
                <td colSpan="5" className="text-center">
                  No payroll runs yet
                </td>
              </tr>
            )}
          </tbody>
        </table>
      )}
    </div>
  );
}
