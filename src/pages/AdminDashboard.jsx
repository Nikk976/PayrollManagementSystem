// src/pages/AdminDashboard.jsx
import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Link, Outlet, useNavigate } from "react-router-dom";
import api from "../api/axios";

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const [stats, setStats] = useState({
    totalEmployees: 0,
    totalPayrollRuns: 0,
    pendingLeaves: 0,
  });
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();

  useEffect(() => {
    fetchSummary();
  }, []);

  async function fetchSummary() {
    try {
      setLoading(true);
      setErrors({});
      const token = localStorage.getItem("token");
      const headers = { Authorization: `Bearer ${token}` };

      const [empRes, payrollRes, leavesRes] = await Promise.allSettled([
        api.get("/api/v1/employees/summary", { headers }),
        api.get("/api/v1/payroll/payroll-runs/summary", { headers }),
        api.get("/api/v1/leaves/summary", { headers }),
      ]);

      if (empRes.status === "rejected") {
        setErrors((prev) => ({ ...prev, employees: "Failed to load employees count" }));
      }
      if (payrollRes.status === "rejected") {
        setErrors((prev) => ({ ...prev, payroll: "Failed to load payroll runs count" }));
      }
      if (leavesRes.status === "rejected") {
        setErrors((prev) => ({ ...prev, leaves: "Failed to load pending leaves count" }));
      }

      setStats({
        totalEmployees:
          empRes.status === "fulfilled" ? empRes.value.data.totalEmployees || 0 : 0,
        totalPayrollRuns:
          payrollRes.status === "fulfilled" ? payrollRes.value.data.totalPayrollRuns || 0 : 0,
        pendingLeaves:
          leavesRes.status === "fulfilled" ? leavesRes.value.data.pendingLeaves || 0 : 0,
      });
    } catch (err) {
      console.error("Failed to load summary stats", err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container-fluid py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h3>Admin Dashboard</h3>
        <div>
          <span className="me-3">
            Signed in as <strong>{user?.username}</strong>
          </span>
          <button className="btn btn-sm btn-outline-secondary" onClick={logout}>
            Logout
          </button>
        </div>
      </div>

      {/* Quick Stats */}
      {!loading && (
        <div className="row mb-4">
          <div className="col-md-4">
            <div className="card text-center shadow-sm">
              <div className="card-body">
                <h5>Total Employees</h5>
                {errors.employees ? (
                  <p className="text-danger small">{errors.employees}</p>
                ) : (
                  <h2>{stats.totalEmployees}</h2>
                )}
              </div>
            </div>
          </div>
          <div className="col-md-4">
            <div className="card text-center shadow-sm">
              <div className="card-body">
                <h5>Total Payroll Runs</h5>
                {errors.payroll ? (
                  <p className="text-danger small">{errors.payroll}</p>
                ) : (
                  <h2>{stats.totalPayrollRuns}</h2>
                )}
              </div>
            </div>
          </div>
          <div className="col-md-4">
            {/* Make this clickable to navigate to Leave Approval */}
            <div
              className="card text-center shadow-sm"
              style={{ cursor: "pointer" }}
              onClick={() => navigate("/admin/leave-approval")}
            >
              <div className="card-body">
                <h5>Pending Leaves</h5>
                {errors.leaves ? (
                  <p className="text-danger small">{errors.leaves}</p>
                ) : (
                  <h2>{stats.pendingLeaves}</h2>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="row">
        {/* Sidebar */}
        <div className="col-md-3">
          <div className="list-group">
            <Link className="list-group-item" to="/admin/employees">Employees</Link>
            <Link className="list-group-item" to="/admin/departments">Departments</Link>
            <Link className="list-group-item" to="/admin/payroll">Payroll Runs</Link>
            <Link className="list-group-item" to="/admin/leaves">Leaves</Link>
            <Link className="list-group-item" to="/admin/reports">Reports</Link>
            {/* New Leave Approval menu item */}
            <Link className="list-group-item" to="/admin/leave-approval">Leave Approvals</Link>
          </div>
        </div>

        {/* Main content */}
        <div className="col-md-9">
          <div className="card p-4 shadow-sm">
            <h5>Welcome, {user?.username}</h5>
            <p>From here you can manage employees, run payrolls, approve leaves, and view reports.</p>
            <hr />
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
}
