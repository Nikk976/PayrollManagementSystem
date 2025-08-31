// src/pages/EmployeeManagement.jsx
import React, { useEffect, useState } from "react";
import api from "../api/axios";

export default function EmployeeManagement() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [newEmp, setNewEmp] = useState({ username: "", email: "", password: "" });
  const [refresh, setRefresh] = useState(false);

  // Fetch all employees
  useEffect(() => {
    setLoading(true);
    api.get("/employees")
      .then((res) => {
        setEmployees(res.data);
        setError("");
      })
      .catch(() => setError("Failed to load employees"))
      .finally(() => setLoading(false));
  }, [refresh]);

  // Add employee
  async function handleAdd(e) {
    e.preventDefault();
    try {
      await api.post(
        `/users/create-employee?username=${encodeURIComponent(newEmp.username)}&email=${encodeURIComponent(newEmp.email)}&password=${encodeURIComponent(newEmp.password)}`
      );



      alert("Employee created");
      setNewEmp({ username: "", email: "", password: "" });
      setRefresh(!refresh);
    } catch (err) {
      console.error("Error creating employee:", err.response || err);
      alert(err?.response?.data?.message || "Failed to create employee");
    }
  }


  async function handleDelete(employeeId, userId) {
    if (!window.confirm("Are you sure you want to delete this employee?")) return;
    try {
      // Step 1: Delete employee record
      await api.delete(`/employees/${employeeId}`);

      // Step 2: Delete associated user record
      await api.delete(`/users/${userId}`);

      alert("Employee and user deleted successfully");
      setRefresh(!refresh);
    } catch (err) {
      console.error("Delete failed:", err.response || err);
      if (err?.response?.status === 403) {
        alert("You are not authorized to delete employees/users (Admin only).");
      } else if (err?.response?.status === 404) {
        alert("Employee or user not found.");
      } else {
        alert("Failed to delete employee/user. Please try again.");
      }
    }
  }

  return (
    <div className="container mt-4">
      <h3>Employee Management</h3>
      <hr />

      {/* Add employee form */}
      <form className="mb-4" onSubmit={handleAdd}>
        <h5>Add New Employee</h5>
        <div className="row g-2">
          <div className="col-md-3">
            <input
              className="form-control"
              placeholder="Username"
              value={newEmp.username}
              onChange={(e) => setNewEmp({ ...newEmp, username: e.target.value })}
              required
            />
          </div>
          <div className="col-md-4">
            <input
              className="form-control"
              type="email"
              placeholder="Email"
              value={newEmp.email}
              onChange={(e) => setNewEmp({ ...newEmp, email: e.target.value })}
              required
            />
          </div>
          <div className="col-md-3">
            <input
              className="form-control"
              type="password"
              placeholder="Password"
              value={newEmp.password}
              onChange={(e) => setNewEmp({ ...newEmp, password: e.target.value })}
              required
            />
          </div>
          <div className="col-md-2">
            <button className="btn btn-primary w-100">Add</button>
          </div>
        </div>
      </form>

      {/* Employee list */}
      {loading ? (
        <p>Loading...</p>
      ) : error ? (
        <div className="alert alert-danger">{error}</div>
      ) : (
        <table className="table table-bordered">
          <thead>
            <tr>
              <th>ID</th>
              <th>Code</th>
              <th>Name</th>
              <th>Email</th>
              <th>Username</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {employees.map((e) => (
              <tr key={e.id}>
                <td>{e.id}</td>
                <td>{e.employeeCode}</td>
                <td>{e.firstName} {e.lastName}</td>
                <td>{e.user?.email}</td>
                <td>{e.user?.username}</td>
                <td>
                  <button
                    className="btn btn-sm btn-danger"
                    onClick={() => handleDelete(e.id, e.user?.id)}
                  >
                    Delete
                  </button>
                </td>

              </tr>
            ))}
            {employees.length === 0 && (
              <tr>
                <td colSpan="6" className="text-center">No employees found</td>
              </tr>
            )}
          </tbody>
        </table>
      )}
    </div>
  );
}
