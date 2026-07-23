import { NavLink, useNavigate } from "react-router-dom";

function AdminSidebar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("admin");

    navigate("/admin/login");
  };

  const activeStyle = {
    backgroundColor: "#2563eb",
    color: "#fff",
  };

  const linkStyle = {
    display: "block",
    padding: "12px 16px",
    marginBottom: "10px",
    textDecoration: "none",
    color: "#333",
    borderRadius: "6px",
  };

  return (
    <div
      style={{
        width: "240px",
        minHeight: "100vh",
        background: "#f5f5f5",
        padding: "20px",
        boxSizing: "border-box",
        borderRight: "1px solid #ddd",
      }}
    >
      <h2>CivicPulse AI</h2>
      <p>Admin Panel</p>

      <hr />

      <NavLink
        to="/admin/dashboard"
        style={({ isActive }) =>
          isActive ? { ...linkStyle, ...activeStyle } : linkStyle
        }
      >
        Dashboard
      </NavLink>

      <NavLink
        to="/admin/complaints"
        style={({ isActive }) =>
          isActive ? { ...linkStyle, ...activeStyle } : linkStyle
        }
      >
        Complaints
      </NavLink>

      {/* Future Features */}

      <NavLink
        to="/admin/users"
        style={({ isActive }) =>
          isActive ? { ...linkStyle, ...activeStyle } : linkStyle
        }
      >
        Users
      </NavLink>

      <NavLink
        to="/admin/reports"
        style={({ isActive }) =>
          isActive ? { ...linkStyle, ...activeStyle } : linkStyle
        }
      >
        Reports
      </NavLink>

      <NavLink
        to="/admin/settings"
        style={({ isActive }) =>
          isActive ? { ...linkStyle, ...activeStyle } : linkStyle
        }
      >
        Settings
      </NavLink>

      <button
        onClick={handleLogout}
        style={{
          width: "100%",
          marginTop: "40px",
          padding: "12px",
          cursor: "pointer",
        }}
      >
        Logout
      </button>
    </div>
  );
}

export default AdminSidebar;