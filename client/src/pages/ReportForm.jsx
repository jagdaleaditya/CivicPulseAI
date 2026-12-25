import { lazy, Suspense, useState } from "react";
import {
  Link,
  useNavigate,
  useOutletContext,
  useParams,
} from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  MapPin,
  ImagePlus,
  Sparkles,
  Check,
  X,
  ClipboardCheck,
  ShieldCheck,
} from "lucide-react";
import toast from "react-hot-toast";
import Evidence from "../components/Evidence";
import { api } from "../api/api";
import { reviewDemo, saveDemo, getDemo } from "../api/demo";
import Analysis from "../components/Analysis";
const LocationPicker = lazy(() => import("../components/LocationPicker"));

export default function ReportForm({ edit = false }) {
  const { reports, path } = useOutletContext();
  const { id } = useParams();
  const old = reports.find((r) => String(r.id) === id);
  if (edit && old?.status !== "Pending")
    return (
      <div className="empty">
        Only your pending reports can be edited.{" "}
        <Link className="inline" to={path + "/dashboard"}>
          Back to overview
        </Link>
      </div>
    );
  return <Draft key={id || "create"} old={old} />;
}
function Draft({ old }) {
  const nav = useNavigate();
  const { demo, path, setReports } = useOutletContext();
  const [location, setLocation] = useState(old?.location || "");
  const [map, setMap] = useState(false);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [review, setReview] = useState(null);
  const [draft, setDraft] = useState(null);
  const photo = preview || old?.image;
  function attach(image) {
    if (!image) return;
    if (
      !["image/jpeg", "image/png", "image/webp"].includes(image.type) ||
      image.size > 5 * 1024 * 1024
    ) {
      setError("Choose a JPG, PNG or WebP up to 5 MB.");
      return;
    }
    setFile(image);
    setError("");
    const reader = new FileReader();
    reader.onload = () => setPreview(reader.result);
    reader.readAsDataURL(image);
  }
  async function analyze(event) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    const data = {
      title: fields.title.trim(),
      description: fields.description.trim(),
      location: location.trim(),
      id: old?.id,
    };
    if (
      data.title.length < 3 ||
      data.description.length < 10 ||
      data.location.length < 2
    ) {
      setError(
        "Enter a title, at least 10 characters of detail and a location.",
      );
      return;
    }
    setDraft(data);
    setBusy(true);
    setError("");
    try {
      const result = demo
        ? reviewDemo(data)
        : await api("/ai/categorize", "post", data);
      if (!demo && !result.review)
        throw Error(
          "This server needs the updated review API before submission.",
        );
      setReview(result);
      window.scrollTo({ top: 0, behavior: "instant" });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  async function submit() {
    setBusy(true);
    setError("");
    try {
      const body = new FormData();
      for (const key of ["title", "description", "location"])
        body.append(key, draft[key]);
      if (file) body.append("image", file);
      if (review.review) body.append("review", review.review);
      const data = { ...draft, ...review.data };
      let id;
      if (demo) {
        id = await saveDemo(data, old?.id, file);
        setReports(getDemo().filter((r) => r.mine));
      } else {
        const saved = await api(
          old ? "/complaints/" + old.id : "/complaints",
          old ? "put" : "post",
          body,
        );
        id = saved.complaintId;
        const row = {
          status: "Pending",
          created_at: new Date().toISOString(),
          ...old,
          ...data,
          id,
          image: saved.image,
        };
        setReports((rows) =>
          old ? rows.map((r) => (r.id === id ? row : r)) : [row, ...rows],
        );
      }
      toast.success(old ? "Report updated" : "Report submitted");
      nav(path + "/complaint/" + id, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <Link
        to={path + (old ? "/complaint/" + old.id : "/dashboard")}
        className="inline back"
      >
        <ArrowLeft size={17} />
        Cancel
      </Link>
      <div className="row formTitle">
        <h1>
          {review
            ? "Review your report"
            : old
              ? "Edit report"
              : "Report an issue"}
        </h1>
        <span>Step {review ? 2 : 1} of 2</span>
      </div>
      <div hidden={!!review}>
        <div className="split">
          <form onSubmit={analyze} className="panel stack">
            <fieldset className="stack" disabled={busy}>
              <label>
                Issue title
                <input
                  name="title"
                  required
                  minLength={3}
                  maxLength={120}
                  defaultValue={old?.title}
                  placeholder="e.g. Broken streetlight near the park"
                />
              </label>
              <label>
                Description
                <textarea
                  name="description"
                  defaultValue={old?.description}
                  required
                  minLength={10}
                  maxLength={2000}
                  rows={5}
                  placeholder="What happened? Include when you noticed it and who is affected."
                />
              </label>
              <label>
                Location
                <input
                  value={location}
                  required
                  minLength={2}
                  maxLength={250}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Street, landmark or coordinates"
                />
              </label>
              <button
                type="button"
                className="inline mapLink"
                onClick={() => setMap(!map)}
              >
                <MapPin size={16} />
                {map ? "Hide map" : "Choose on map"}
              </button>
              {map && (
                <Suspense fallback={<p>Loading map…</p>}>
                  <LocationPicker setLocation={setLocation} />
                </Suspense>
              )}
              <label
                className="upload"
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  attach(e.dataTransfer.files[0]);
                }}
              >
                <ImagePlus />
                {photo ? "Replace photo" : "Add a photo (optional)"}
                <small>JPG, PNG or WebP · Up to 5 MB</small>
                <input
                  type="file"
                  accept="image/png,image/webp,image/jpeg"
                  onChange={(e) => {
                    attach(e.target.files[0]);
                    e.target.value = "";
                  }}
                />
              </label>
              {photo && (
                <div className="thumb">
                  <Evidence report={old} preview={preview} />
                  {file && (
                    <button
                      className="icon"
                      type="button"
                      aria-label="Remove selected photo"
                      onClick={() => {
                        setFile(null);
                        setPreview(null);
                      }}
                    >
                      <X size={18} />
                    </button>
                  )}
                </div>
              )}
              {error && <p role="alert">{error}</p>}
              <button className="btn dark">
                {busy
                  ? "Checking your report…"
                  : demo
                    ? "Review report"
                    : "Review with AI"}{" "}
                <ArrowRight />
              </button>
            </fieldset>
          </form>
          <aside className="panel tips stack">
            <h3>
              <Sparkles size={20} />{" "}
              {demo ? "Demo routing" : "AI-assisted routing"}
            </h3>
            <p>
              {demo
                ? "Try describing a pothole, a leaking pipe or a broken streetlight. This demo uses local rules."
                : "CivicPulse uses the title and description to suggest a category, summary and priority. Keep personal details out of the report."}
            </p>
            <p>
              <ClipboardCheck /> Review the suggested department before you
              submit.
            </p>
            <p>
              <ShieldCheck />{" "}
              {demo
                ? "Demo reports stay in this tab."
                : "Admins can adjust priority and routing during review."}
            </p>
          </aside>
        </div>
      </div>
      {review && (
        <div className="split">
          <div className="panel stack">
            <h2>{draft.title}</h2>
            <p className="location">
              <MapPin size={18} />
              {draft.location}
            </p>
            <p className="description">{draft.description}</p>
            {photo && <Evidence report={old} preview={preview} />}
            <button
              className="inline"
              disabled={busy}
              onClick={() => {
                setReview(null);
                setError("");
              }}
            >
              <ArrowLeft size={17} />
              Edit details
            </button>
          </div>
          <div className="stack">
            <Analysis data={review.data} review />
            {review.duplicate ? (
              <p role="alert">
                A similar report is already open at this location. Check the
                location or describe what’s different.
              </p>
            ) : (
              <>
                <p>
                  {demo
                    ? "Demo only. Your report stays in this browser tab."
                    : review.data.source === "rules"
                      ? "There wasn’t a clear match. An admin can review these rule-based suggestions."
                      : "Your report will enter the CivicPulse admin queue."}
                </p>
                {error && <p role="alert">{error}</p>}
                <button className="btn orange" disabled={busy} onClick={submit}>
                  {busy ? "Saving…" : old ? "Save report" : "Submit report"}
                  <Check />
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
