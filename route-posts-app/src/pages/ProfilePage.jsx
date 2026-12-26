import { useEffect, useState } from "react";
import { changePassword, getProfileData } from "../api/authService";
import { extractErrorMessage } from "../api/client";

export default function ProfilePage() {
  const [profile, setProfile] = useState(
    JSON.parse(localStorage.getItem("topost_user") || "null")
  );
  const [passwords, setPasswords] = useState({
    password: "",
    newPassword: "",
  });
  const [status, setStatus] = useState({ type: "", message: "" });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function fetchProfile() {
      try {
        const res = await getProfileData();
        const userData = res?.data?.user || res?.data || res;
        if (userData) {
          setProfile(userData);
          localStorage.setItem("topost_user", JSON.stringify(userData));
        }
      } catch {
        return;
      }
    }

    fetchProfile();
  }, []);

  async function handleChangePassword(e) {
    e.preventDefault();
    setStatus({ type: "", message: "" });
    setLoading(true);

    try {
      const res = await changePassword(passwords);
      const newToken = res?.data?.token || res?.token;
      if (newToken) {
        localStorage.setItem("topost_token", newToken);
      }
      setPasswords({ password: "", newPassword: "" });
      setStatus({ type: "success", message: "Password updated successfully." });
    } catch (err) {
      setStatus({ type: "danger", message: extractErrorMessage(err) });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="row justify-content-center">
      <div className="col-lg-7">
        <div className="card border-0 shadow-sm rounded-4 mb-4">
          <div className="card-body">
            <h4 className="fw-bold mb-2">Profile</h4>
            <div className="text-muted">Name: {profile?.name || "—"}</div>
            <div className="text-muted">Email: {profile?.email || "—"}</div>
          </div>
        </div>

        <div className="card border-0 shadow-sm rounded-4">
          <div className="card-body">
            <h5 className="fw-bold mb-3">Change Password</h5>

            {status.message && (
              <div className={`alert alert-${status.type} py-2`}>{status.message}</div>
            )}

            <form onSubmit={handleChangePassword}>
              <div className="mb-3">
                <label className="form-label">Current Password</label>
                <input
                  type="password"
                  className="form-control"
                  required
                  value={passwords.password}
                  onChange={(e) =>
                    setPasswords({ ...passwords, password: e.target.value })
                  }
                />
              </div>

              <div className="mb-3">
                <label className="form-label">New Password</label>
                <input
                  type="password"
                  className="form-control"
                  required
                  value={passwords.newPassword}
                  onChange={(e) =>
                    setPasswords({ ...passwords, newPassword: e.target.value })
                  }
                />
              </div>

              <button className="btn btn-primary" disabled={loading}>
                {loading ? "Updating..." : "Update Password"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}