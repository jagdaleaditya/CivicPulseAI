import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useLocation,
} from "react-router-dom";
import { useEffect } from "react";
import LandingPage from "./pages/LandingPage";
import Auth from "./pages/Auth";
import Workspace from "./pages/Workspace";
import Dashboard from "./pages/Dashboard";
import ComplaintDetails from "./pages/ComplaintDetails";
import ReportForm from "./pages/ReportForm";
import "./portal.css";

function Scroll() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash)
      document
        .getElementById(hash.slice(1))
        ?.scrollIntoView({ behavior: "instant" });
    else window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname, hash]);
  return null;
}
export default function App() {
  return (
    <BrowserRouter>
      <Scroll />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Auth key="login" />} />
        <Route path="/register" element={<Auth key="register" register />} />
        <Route path="/admin/login" element={<Auth key="admin" admin />} />
        {[false, true].flatMap((demo) =>
          [false, true].map((admin) => {
            const path = (demo ? "/demo" : "") + (admin ? "/admin" : "");
            return (
              <Route
                key={path}
                path={path || "/"}
                element={<Workspace key={path} admin={admin} demo={demo} />}
              >
                <Route
                  path="dashboard"
                  element={<Dashboard key="overview" />}
                />
                <Route
                  path={admin ? "complaints" : "my-complaints"}
                  element={<Dashboard key="list" list />}
                />
                <Route path="complaint/:id" element={<ComplaintDetails />} />
                {!admin && (
                  <>
                    <Route path="create-complaint" element={<ReportForm />} />
                    <Route
                      path="edit-complaint/:id"
                      element={<ReportForm edit />}
                    />
                  </>
                )}
              </Route>
            );
          }),
        )}
        <Route
          path="*"
          element={
            <div className="empty">
              <h1>Page not found</h1>
              <Link className="inline" to="/">
                Return home
              </Link>
            </div>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
