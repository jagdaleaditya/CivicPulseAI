import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, Eye, EyeOff, Play } from "lucide-react";
import { api, tokenKey, profileKey } from "../api/api";
import Brand from "../components/Brand";
export default function Auth({ register = false, admin = false }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [show, setShow] = useState(false);
  const nav = useNavigate();
  const { state } = useLocation();
  const report = state?.report && !admin;
  async function submit(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError("");
    try {
      const res = await api(
        admin ? "/admin/login" : register ? "/auth/register" : "/auth/login",
        "post",
        values,
        admin,
      );
      localStorage.setItem(tokenKey(admin), res.token);
      localStorage.setItem(
        profileKey(admin),
        JSON.stringify(res[profileKey(admin)]),
      );
      nav(
        admin
          ? "/admin/dashboard"
          : report
            ? "/create-complaint"
            : "/dashboard",
        { replace: true },
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="auth">
      <div className="poster">
        <Brand />
        <h1>
          {admin ? (
            <>
              City operations,
              <br />
              in one place.
            </>
          ) : (
            <>
              Your city.
              <br />
              Your <em>voice.</em>
            </>
          )}
        </h1>
      </div>
      <div className="sign">
        <Link className="inline" to="/">
          <ArrowLeft size={16} />
          Back to home
        </Link>
        <form onSubmit={submit} className="stack">
          <div>
            <div className="eyebrow">{admin ? "Admin" : "Citizen"} portal</div>
            <h2>
              {register
                ? "Create an account"
                : admin
                  ? "Admin sign in"
                  : "Welcome back"}
            </h2>
            <p>
              {report
                ? register
                  ? "Create your account to report an issue."
                  : "Sign in or create an account to report an issue."
                : admin
                  ? "Review and manage incoming civic reports."
                  : register
                    ? "Report local issues and follow their progress."
                    : "Sign in to view your reports and updates."}
            </p>
          </div>
          {register && (
            <label>
              Full name
              <input
                name="name"
                autoComplete="name"
                required
                maxLength={120}
                pattern=".*\S.*"
              />
            </label>
          )}
          <label>
            Email address
            <input
              type="email"
              name="email"
              autoComplete="email"
              placeholder="you@example.com"
              required
              maxLength={254}
            />
          </label>
          <label>
            Password
            <span className="password">
              <input
                type={show ? "text" : "password"}
                name="password"
                placeholder={
                  register ? "At least 6 characters" : "Enter password"
                }
                autoComplete={register ? "new-password" : "current-password"}
                required
                minLength={register ? 6 : 1}
              />
              <button
                type="button"
                className="icon"
                aria-label={show ? "Hide password" : "Show password"}
                onClick={() => setShow(!show)}
              >
                {show ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </span>
          </label>
          {error && <p role="alert">{error}</p>}
          <button className="btn dark" disabled={busy}>
            {busy ? "Please wait…" : register ? "Create account" : "Sign in"}{" "}
            <ArrowRight />
          </button>
          {!admin && (
            <p>
              {register ? "Already registered? " : "New here? "}
              <Link
                className="inline"
                to={register ? "/login" : "/register"}
                state={state}
              >
                {register ? "Log in" : "Create an account"}
              </Link>
            </p>
          )}
          <Link
            className="btn outline"
            to={
              admin
                ? "/demo/admin/dashboard"
                : report
                  ? "/demo/create-complaint"
                  : "/demo/dashboard"
            }
          >
            <Play size={16} />
            Try the {admin ? "admin" : "citizen"} demo
          </Link>
        </form>
        <Link className="inline" to={admin ? "/login" : "/admin/login"}>
          {admin ? "Citizen" : "Admin"} sign in <ArrowRight size={16} />
        </Link>
      </div>
    </main>
  );
}
