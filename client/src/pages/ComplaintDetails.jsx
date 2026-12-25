import {
  Link,
  useLocation,
  useNavigate,
  useOutletContext,
  useParams,
} from "react-router-dom";
import { useState } from "react";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  MapPin,
  Trash2,
  Pencil,
  Check,
  UserRound,
} from "lucide-react";
import { api, priorities, categories, label, statuses, date } from "../api/api";
import { saveDemo } from "../api/demo";
import Evidence from "../components/Evidence";
import Analysis from "../components/Analysis";

function Update({ report, save, busy }) {
  const [category, setCategory] = useState(
    Object.hasOwn(categories, report.category) ? report.category : "other",
  );
  return (
    <form
      className="panel stack"
      onSubmit={(e) => {
        e.preventDefault();
        save({
          ...Object.fromEntries(new FormData(e.currentTarget)),
          department: categories[category] + " Department",
        });
      }}
    >
      <h3>Review report</h3>
      <label>
        Category
        <select
          name="category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          {Object.keys(categories).map((k) => (
            <option key={k} value={k}>
              {label(k)}
            </option>
          ))}
        </select>
      </label>
      <p>Routes to {categories[category]} Department</p>
      <div className="pair">
        {Object.entries({ priority: priorities, status: statuses }).map(
          ([name, options]) => (
            <label key={name}>
              {label(name)}
              <select name={name} defaultValue={report[name]}>
                {options.map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </label>
          ),
        )}
      </div>
      <button className="btn dark" disabled={busy}>
        Save changes <Check />
      </button>
    </form>
  );
}

export default function ComplaintDetails() {
  const { id } = useParams();
  const { state } = useLocation();
  const nav = useNavigate();
  const { admin, demo, reports, setReports, path, listPath } =
    useOutletContext();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const r = reports.find((item) => String(item.id) === id);
  const back = state?.fromList
    ? listPath + "?" + state.query
    : path + "/dashboard";
  if (!r)
    return (
      <div className="empty">
        <h2>Report unavailable</h2>
        <Link className="inline" to={back}>
          Back to reports
        </Link>
      </div>
    );

  async function save(data) {
    if (
      !data &&
      !confirm("Permanently delete report #" + id + " and its photo?")
    )
      return;
    setBusy(true);
    setError("");
    try {
      if (demo) await saveDemo(data, r.id);
      else
        await api(
          (admin ? "/admin" : "") + "/complaints/" + id,
          data ? "put" : "delete",
          data,
          admin,
        );
      setReports((rows) =>
        data
          ? rows.map((item) => (item.id === r.id ? { ...item, ...data } : item))
          : rows.filter((item) => item.id !== r.id),
      );
      toast.success(data ? "Report updated" : "Report deleted");
      if (!data) nav(back, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <Link className="inline back" to={back}>
        <ArrowLeft size={17} />
        Back to {state?.fromList ? "reports" : "overview"}
      </Link>
      <div className="split">
        <div className="stack">
          <section className="panel stack">
            <div className="row">
              <div className="eyebrow">
                Report #{r.id} · {date(r.created_at)}
              </div>
              <span className="badge" data-status={r.status}>
                {r.status}
              </span>
            </div>
            <h1>{r.title}</h1>
            <p className="location">
              <MapPin size={18} />
              <a
                href={
                  "https://www.google.com/maps/search/?api=1&query=" +
                  encodeURIComponent(r.location)
                }
                target="_blank"
                rel="noreferrer"
              >
                {r.location} ↗
              </a>
            </p>
            {admin && (
              <p className="location">
                <UserRound size={18} />
                {r.citizen} {r.email && " · " + r.email}
              </p>
            )}
            <p className="description">{r.description}</p>
            {r.image && <Evidence report={r} />}
            <div className="timeline">
              {statuses.map((status, i) => (
                <div
                  key={status}
                  className={i <= statuses.indexOf(r.status) ? "done" : ""}
                >
                  <b>
                    {i <= statuses.indexOf(r.status) ? (
                      <Check size={16} />
                    ) : (
                      i + 1
                    )}
                  </b>
                  {status}
                </div>
              ))}
            </div>
          </section>
          <div className="actions">
            {!admin && r.status === "Pending" && (
              <Link className="btn outline" to={path + "/edit-complaint/" + id}>
                <Pencil />
                Edit report
              </Link>
            )}
            <button
              className="btn danger"
              disabled={busy}
              onClick={() => save(null)}
            >
              <Trash2 />
              Delete report
            </button>
          </div>
        </div>
        <div className="stack">
          <Analysis data={r} />
          {admin && (
            <Update
              report={r}
              save={save}
              busy={busy}
              key={[id, r.status, r.category, r.priority].join()}
            />
          )}
          {error && <p role="alert">{error}</p>}
        </div>
      </div>
    </>
  );
}
