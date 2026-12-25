import { Link, useOutletContext, useSearchParams } from "react-router-dom";
import {
  Plus,
  ArrowRight,
  ChevronRight,
  Search,
  ClipboardList,
  Clock3,
  Loader,
  CircleCheck,
  RotateCw,
  Users,
} from "lucide-react";
import { date, statuses, priorities, label } from "../api/api";
import ReportIcon from "../components/ReportIcon";
export default function Dashboard({ list = false }) {
  const { admin, user, path, listPath, reports, refresh, users } =
    useOutletContext();
  const [params, setParams] = useSearchParams();
  const search = params.get("q") || "";
  const filter = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    next.delete("page");
    setParams(next, { replace: true });
  };
  const result = list
    ? reports.filter(
        (row) =>
          ["category", "priority", "status", "department"].every(
            (k) => !params.get(k) || row[k] === params.get(k),
          ) &&
          [row.title, row.description, row.location, row.citizen, "#" + row.id]
            .join(" ")
            .toLowerCase()
            .includes(search.toLowerCase()),
      )
    : reports;
  const pages = Math.ceil(result.length / 10);
  const page = Math.min(
    pages || 1,
    Math.max(1, Number(params.get("page")) || 1),
  );
  const rows = list
    ? result.slice((page - 1) * 10, page * 10)
    : result.slice(0, 5);
  const pending = reports.filter((r) => r.status === "Pending").length;
  const create = (
    <Link className="btn orange" to={path + "/create-complaint"}>
      <Plus />
      Report an issue
    </Link>
  );
  return (
    <>
      {!list ? (
        <>
          <div className="welcome">
            <div>
              <div className="eyebrow">
                {admin ? "Admin overview" : "Citizen overview"}
              </div>
              <h1>
                {admin
                  ? "City operations"
                  : "Hello, " + (user?.split(" ")[0] || "neighbor")}
              </h1>
              <p>
                {admin
                  ? pending +
                    " pending " +
                    (pending === 1 ? "report needs" : "reports need") +
                    " review."
                  : "Report an issue or check on your neighborhood."}
              </p>
              {admin ? (
                <Link to={listPath} className="btn dark">
                  Open queue <ArrowRight />
                </Link>
              ) : (
                create
              )}
            </div>
          </div>
          <div className="metrics">
            {["All reports", ...statuses].map((status, i) => {
              const Icon = [ClipboardList, Clock3, Loader, CircleCheck][i];
              return (
                <Link
                  key={status}
                  to={
                    listPath +
                    (i ? "?status=" + encodeURIComponent(status) : "")
                  }
                >
                  <span>
                    <Icon size={17} />
                    {status}
                  </span>
                  <strong>
                    {i
                      ? reports.filter((r) => r.status === status).length
                      : reports.length}
                  </strong>
                </Link>
              );
            })}
            {admin && users != null && (
              <div>
                <span>
                  <Users size={17} />
                  Citizens
                </span>
                <strong>{users}</strong>
              </div>
            )}
          </div>
        </>
      ) : null}
      <div className="row heading">
        <h2>
          {list ? (admin ? "Report queue" : "My reports") : "Recent reports"}
        </h2>
        <div className="actions">
          <button
            className="icon"
            aria-label="Refresh reports"
            onClick={refresh}
          >
            <RotateCw size={18} />
          </button>
          {list ? (
            !admin && create
          ) : (
            <Link className="inline" to={listPath}>
              View all <ArrowRight size={16} />
            </Link>
          )}
        </div>
      </div>
      {list && (
        <div className="filters">
          <label className="search">
            <Search size={18} />
            <input
              aria-label="Search reports"
              placeholder="Search reports"
              value={search}
              onChange={(e) => filter("q", e.target.value)}
            />
          </label>
          {Object.entries({
            status: statuses,
            priority: priorities,
            category: [...new Set(reports.map((r) => r.category))],
            ...(admin
              ? {
                  department: [
                    ...new Set(
                      reports.map((r) => r.department).filter(Boolean),
                    ),
                  ],
                }
              : {}),
          }).map(([k, values]) => (
            <select
              key={k}
              aria-label={label(k)}
              value={params.get(k) || ""}
              onChange={(e) => filter(k, e.target.value)}
            >
              <option value="">{label(k)}</option>
              {values.map((v) => (
                <option key={v} value={v}>
                  {label(v)}
                </option>
              ))}
            </select>
          ))}
          {params.size > 0 && (
            <button className="inline" onClick={() => setParams({})}>
              Clear
            </button>
          )}
        </div>
      )}
      <div className="panel listing">
        {rows.length ? (
          <>
            <div className="item table-head">
              <span>Issue</span>
              <span>{admin ? "Reported by" : "Department"}</span>
              <span>Priority</span>
              <span>Status</span>
              <span>Reported</span>
            </div>
            {rows.map((r) => (
              <Link
                key={r.id}
                className="item"
                to={path + "/complaint/" + r.id}
                state={{ fromList: list, query: params.toString() }}
              >
                <div className="issue">
                  <ReportIcon category={r.category} />
                  <div>
                    <strong>{r.title}</strong>
                    <small>
                      #{r.id} · {r.location}
                    </small>
                  </div>
                </div>
                <span>
                  {admin ? r.citizen : r.department?.replace(" Department", "")}
                </span>
                <span className={"priority " + r.priority}>{r.priority}</span>
                <span className="badge" data-status={r.status}>
                  {r.status}
                </span>
                <span>{date(r.created_at)}</span>
                <ChevronRight size={16} />
              </Link>
            ))}
          </>
        ) : (
          <div className="empty">
            <ClipboardList />
            <h3>{reports.length ? "No matching reports" : "No reports yet"}</h3>
            <p>
              {reports.length
                ? "Try removing a filter or changing your search."
                : admin
                  ? "New reports will appear here."
                  : "Submit your first report to follow it here."}
            </p>
          </div>
        )}
      </div>
      {list && pages > 1 && (
        <div className="row pagination">
          <Link
            to={
              "?" +
              new URLSearchParams({
                ...Object.fromEntries(params),
                page: Math.max(1, page - 1),
              })
            }
          >
            Previous
          </Link>
          Page {page} of {pages}
          <Link
            to={
              "?" +
              new URLSearchParams({
                ...Object.fromEntries(params),
                page: Math.min(pages, page + 1),
              })
            }
          >
            Next
          </Link>
        </div>
      )}
    </>
  );
}
