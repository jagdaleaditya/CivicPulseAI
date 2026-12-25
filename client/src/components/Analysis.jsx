import { Sparkles, Building2, Tag, Flag } from "lucide-react";
import { label } from "../api/api";

export default function Analysis({ data, review = false }) {
  return (
    <section className="panel analysis stack">
      <h3>
        <Sparkles size={20} />{" "}
        {review
          ? data.source === "groq"
            ? "AI analysis"
            : data.source === "local"
              ? "Local AI review"
              : "Rule-based review"
          : "Routing summary"}
      </h3>
      <p>{data.summary || data.description}</p>
      <dl>
        <div>
          <dt>
            <Tag />
            Category
          </dt>
          <dd>{label(data.category)}</dd>
        </div>
        <div>
          <dt>
            <Flag />
            Priority
          </dt>
          <dd className={"priority " + data.priority}>{data.priority}</dd>
        </div>
        <div>
          <dt>
            <Building2 />
            Department
          </dt>
          <dd>{data.department || "Awaiting assignment"}</dd>
        </div>
      </dl>
    </section>
  );
}
