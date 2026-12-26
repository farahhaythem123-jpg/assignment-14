import { Link, useNavigate, useLocation } from "react-router-dom";

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const token = localStorage.getItem("topost_token");

  function handleLogout() {
    localStorage.removeItem("topost_token");
    localStorage.removeItem("topost_token_user");
    navigate("/login");
  }

  return (
    <nav className="navbar navbar-expand-lg bg-white border-bottom sticky-top">
      <div className="container">
        <Link className="navbar-brand fw-bold text-primary" to="/">
          ToPost
        </Link>

        {token && (
          <div className="d-flex align-items-center gap-2">
            <Link
              className={`btn btn-sm ${
                location.pathname === "/" ? "btn-primary" : "btn-outline-primary"
              }`}
              to="/"
            >
              Home
            </Link>
            <Link
              className={`btn btn-sm ${
                location.pathname === "/profile"
                  ? "btn-primary"
                  : "btn-outline-primary"
              }`}
              to="/profile"
            >
              Profile
            </Link>
            <button className="btn btn-sm btn-outline-danger" onClick={handleLogout}>
              Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}