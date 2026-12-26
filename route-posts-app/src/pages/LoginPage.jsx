import { useState } from "react";
import { Link } from "react-router-dom";
import { signinUser } from "../api/authService";
import { extractErrorMessage } from "../api/client";

function extractToken(res) {
  return (
    res?.data?.token ||
    res?.token ||
    res?.data?.accessToken ||
    res?.accessToken ||
    res?.data?.data?.token ||
    null
  );
}

export default function LoginPage() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await signinUser({
        email: form.email.trim(),
        password: form.password,
      });

      const token = extractToken(res);
      if (!token) {
        setError("تم تسجيل الدخول لكن لم يتم استلام توكن من السيرفر.");
        return;
      }

      localStorage.setItem("topost_token", token);
      window.location.replace("/");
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
          <h3 className="fw-bold mb-1">Login</h3>
          <p className="text-muted small mb-4">Sign in to your ToPost account</p>

          {error && <div className="alert alert-danger py-2">{error}</div>}

          <form onSubmit={handleSubmit}>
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

            <div className="mb-3">
              <label className="form-label">Password</label>
              <input
                type="password"
                className="form-control"
                required
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </div>

            <button className="btn btn-primary w-100" disabled={loading}>
              {loading ? "Signing in..." : "Login"}
            </button>
          </form>

          <div className="text-center mt-3 small">
            Don&apos;t have an account? <Link to="/signup">Sign Up</Link>
          </div>
        </div>
      </div>
    </div>
  );
}