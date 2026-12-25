import { useEffect, useState } from "react";
import {
  Navigate,
  Link,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { LogOut, ArrowLeftRight, RotateCcw } from "lucide-react";
import Brand from "../components/Brand";
import { api, logout, profileKey, tokenKey } from "../api/api";
import { getDemo, resetDemo } from "../api/demo";

export default function Workspace({ admin, demo }) {
  const nav = useNavigate();
  const { pathname } = useLocation();
  const path = (demo ? "/demo" : "") + (admin ? "/admin" : "");
  const allowed = demo || localStorage.getItem(tokenKey(admin));
  const user = demo
    ? admin
      ? "City team"
      : "Aarav Patil"
    : JSON.parse(localStorage.getItem(profileKey(admin)) || "null")?.name;
  const [reports, setReports] = useState(null);
  const [users, setUsers] = useState(null);
  const [error, setError] = useState("");
  const [attempt, reload] = useState(0);
  const listPath = path + (admin ? "/complaints" : "/my-complaints");
  useEffect(() => {
    if (!allowed) return;
    let current = true;
    async function load() {
      try {
        const rows = demo
          ? getDemo().filter((row) => admin || row.mine)
          : (
              await api(
                admin ? "/admin/complaints" : "/complaints/my",
                "get",
                null,
                admin,
              )
            ).complaints;
        if (current) {
          setReports(rows);
          setError("");
        }
        if (admin && pathname.endsWith("/dashboard")) {
          const total = demo
            ? new Set(rows.map((r) => r.citizen)).size
            : (await api("/admin/dashboard", "get", null, true)).totalUsers;
          if (current) setUsers(total);
        }
      } catch (err) {
        if (current) setError(err.message);
      }
    }
    load();
    window.addEventListener("focus", load);
    return () => {
      current = false;
      window.removeEventListener("focus", load);
    };
  }, [admin, demo, allowed, attempt, pathname]);
  if (!allowed)
    return (
      <Navigate
        replace
        to={admin ? "/admin/login" : "/login"}
        state={{ report: pathname === "/create-complaint" }}
      />
    );
  const match = pathname.match(/\/complaint\/(\d+)$/);
  const switchPath =
    (admin ? "/demo" : "/demo/admin") +
    (match && reports?.some((r) => r.mine && String(r.id) === match[1])
      ? match[0]
      : "/dashboard");
  return (
    <div className="portal">
      {demo && (
        <div className="demo">
          <div className="wrap">
            <span>
              Demo mode <span>· Sample data in this tab</span>
            </span>
            <Link to={switchPath}>
              <ArrowLeftRight size={15} />
              Switch to {admin ? "citizen" : "admin"}
            </Link>
            <button
              aria-label="Reset demo"
              title="Reset demo"
              onClick={() => {
                if (
                  confirm(
                    "Reset sample reports and remove your changes in this tab?",
                  )
                ) {
                  resetDemo();
                  reload((n) => n + 1);
                  nav(path + "/dashboard");
                }
              }}
            >
              <RotateCcw size={16} />
            </button>
          </div>
        </div>
      )}
      <header className="bar">
        <div className="wrap">
          <Brand />
          <nav>
            <NavLink to={path + "/dashboard"}>Overview</NavLink>
            <NavLink to={listPath}>
              {admin ? "Report queue" : "My reports"}
            </NavLink>
          </nav>
          <div className="profile">
            <b>{user?.[0] || "C"}</b>
            <span>{admin ? "Admin" : "Citizen"} portal</span>
            <button
              title={demo ? "Exit demo" : "Log out"}
              className="icon"
              aria-label={demo ? "Exit demo" : "Log out"}
              onClick={() => {
                if (!demo) logout(admin);
                nav("/");
              }}
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </header>
      <main className="wrap">
        {error && (
          <p role="alert">
            {error} <button onClick={() => reload((n) => n + 1)}>Retry</button>
          </p>
        )}
        {reports ? (
          <Outlet
            context={{
              admin,
              demo,
              user,
              path,
              listPath,
              reports,
              users,
              setReports,
              refresh: () => reload((n) => n + 1),
            }}
          />
        ) : (
          !error && (
            <p className="empty" role="status">
              Loading reports…
            </p>
          )
        )}
      </main>
    </div>
  );
}
