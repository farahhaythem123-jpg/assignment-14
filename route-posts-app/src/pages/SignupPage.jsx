import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signupUser } from "../api/authService";
import { extractErrorMessage } from "../api/client";

export default function SignupPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    rePassword: "",
    dateOfBirth: "2000-01-01",
    gender: "female",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (form.password !== form.rePassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        rePassword: form.rePassword,
        dateOfBirth: form.dateOfBirth,
        gender: form.gender,
      };

      const res = await signupUser(payload);
      const token = res?.data?.token || res?.token;

      if (token) {
        localStorage.setItem("topost_token", token);
        navigate("/");
      } else {
        navigate("/login");
      }
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="row justify-content-center mt-4">
      <div className="col-md-5">
        <div className="card shadow-sm border-0 rounded-4 p-4">
          <h3 className="fw-bold mb-1">Sign Up</h3>
          <p className="text-muted small mb-4">Create a new ToPost account</p>

          {error && <div className="alert alert-danger py-2">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label">Name</label>
              <input
                type="text"
                className="form-control"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Email</label>
              <input
                type="email"
                className="form-control"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>

            <div className="row g-2 mb-3">
              <div className="col-sm-6">
                <label className="form-label">Date of Birth</label>
                <input
                  type="date"
                  className="form-control"
                  required
                  value={form.dateOfBirth}
                  onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })}
                />
              </div>

              <div className="col-sm-6">
                <label className="form-label">Gender</label>
                <select
                  className="form-select"
                  value={form.gender}
                  onChange={(e) => setForm({ ...form, gender: e.target.value })}
                >
                  <option value="female">female</option>
                  <option value="male">male</option>
                </select>
              </div>
            </div>

            <div className="mb-3">
              <label className="form-label">Password</label>
              <input
                type="password"
                className="form-control"
                required
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
              <div className="form-text small">
                At least 8 chars with uppercase, lowercase, number, and symbol (e.g. Route@1234).
              </div>
            </div>

            <div className="mb-3">
              <label className="form-label">Confirm Password</label>
              <input
                type="password"
                className="form-control"
                required
                value={form.rePassword}
                onChange={(e) => setForm({ ...form, rePassword: e.target.value })}
              />
            </div>

            <button className="btn btn-primary w-100" disabled={loading}>
              {loading ? "Creating account..." : "Sign Up"}
            </button>
          </form>

          <div className="text-center mt-3 small">
            Already have an account? <Link to="/login">Login</Link>
          </div>
        </div>
      </div>
    </div>
  );
}