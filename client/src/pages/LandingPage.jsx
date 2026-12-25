import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Play,
  Menu,
  X,
  Plus,
  Camera,
  Sparkles,
  ClipboardCheck,
  Lightbulb,
  Construction,
  CircleCheck,
  Clock3,
  MapPin,
} from "lucide-react";
import Brand from "../components/Brand";
import "./landing.css";

const steps = [
  [
    Camera,
    "Report an issue",
    "Describe what you see, mark the location and add a photo if you have one.",
  ],
  [
    Sparkles,
    "Review AI analysis",
    "Check the summary, priority and recommended department before submitting.",
  ],
  [
    ClipboardCheck,
    "Track the fix",
    "Follow your report from the admin queue through work in progress to resolution.",
  ],
];
const faqs = [
  [
    "What can I report?",
    "Report everyday public issues such as potholes, leaking pipes, missed waste collection, broken streetlights and blocked drains. For immediate danger, call your local emergency services.",
  ],
  [
    "How does AI process my report?",
    "A built-in text classifier suggests a category from your title and description. Safety keywords help set priority, and a short excerpt summarizes the issue. CivicPulse maps the category to a department and checks for similar open reports at the same location. If the match is unclear, you’ll see a labeled rule-based suggestion. Admins make the final decision.",
  ],
  [
    "Does my report go directly to the city?",
    "Reports enter the CivicPulse admin queue for review. This independent project has no direct connection to municipal dispatch systems.",
  ],
  [
    "Can I try it without an account?",
    "Yes. Choose Try demo to work with sample data in this browser tab, switch between citizen and admin views and try rule-based routing. Demo reports never enter the real queue.",
  ],
  [
    "Can I change a report after submitting?",
    "Yes. Open My reports and select a pending report to edit it. Once review has started, you can still follow its status from the same page.",
  ],
];
function Marker({ fixed = false }) {
  return (
    <Link
      to={"/demo/complaint/" + (fixed ? 1023 : 1024)}
      className={"marker " + (fixed ? "fixed" : "working")}
      aria-label={
        fixed
          ? "View demo report for a fixed streetlight"
          : "View demo report for a pothole repair"
      }
    >
      <span className="mark-icon">
        {fixed ? <Lightbulb /> : <Construction />}
      </span>
      <span>
        {fixed ? "Streetlight" : "Pothole"}
        <small>
          {fixed ? <CircleCheck /> : <Clock3 />}
          {fixed ? "Resolved" : "In progress"}
        </small>
      </span>
    </Link>
  );
}
export default function LandingPage() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("home");
  const loggedIn = Boolean(localStorage.getItem("token"));
  useEffect(() => {
    function update() {
      const y = window.innerHeight * 0.33;
      setActive(
        document.querySelector("#faq").getBoundingClientRect().top < y ||
          window.scrollY + innerHeight >= document.body.scrollHeight - 2
          ? "faq"
          : document.querySelector("#how-it-works").getBoundingClientRect()
                .top < y
            ? "how-it-works"
            : "home",
      );
    }
    window.addEventListener("scroll", update);
    update();
    return () => window.removeEventListener("scroll", update);
  }, []);
  return (
    <div className="landing" id="home">
      <header className="top">
        <div className="wrap">
          <Brand />
          <nav className={open ? "open" : ""} onClick={() => setOpen(false)}>
            {["Home", "How it works", "FAQ"].map((label) => {
              const id = label.toLowerCase().replaceAll(" ", "-");
              return (
                <a
                  key={id}
                  href={"#" + id}
                  aria-current={active === id ? "location" : undefined}
                >
                  {label}
                </a>
              );
            })}
            <Link to="/admin/login">
              Admin portal <ArrowUpRight size={15} />
            </Link>
            <Link className="mobileLogin" to="/login">
              Log in
            </Link>
          </nav>
          <div className="links">
            {loggedIn ? (
              <Link className="btn dark" to="/dashboard">
                Dashboard <ArrowRight />
              </Link>
            ) : (
              <>
                <Link to="/login">Log in</Link>
                <Link className="btn dark" to="/register">
                  Get started <ArrowRight />
                </Link>
              </>
            )}
            <button
              className="menu icon"
              aria-expanded={open}
              aria-label="Menu"
              onClick={() => setOpen(!open)}
            >
              {open ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      <main>
        <section className="hero">
          <div className="wrap">
            <div className="pitch">
              <div className="eyebrow">
                <Sparkles size={17} fill="currentColor" /> AI-powered civic
                reporting
              </div>
              <h1>
                Your city.
                <br />
                Your <em>voice.</em>
              </h1>
              <p>
                Report local issues, let AI find the right department, and track
                progress from complaint to resolution.
              </p>
              <div className="actions">
                <Link className="btn orange" to="/create-complaint">
                  Report an issue <ArrowRight />
                </Link>
                <Link className="btn outline" to="/demo/dashboard">
                  <Play fill="currentColor" size={16} /> Try demo
                </Link>
              </div>
            </div>
          </div>
          <div className="scene">
            <img
              src="/pune.webp"
              fetchPriority="high"
              alt="Pune’s Shaniwar Wada, a metro train and a busy street at sunset"
            />
            <Marker fixed />
            <Marker />
          </div>
        </section>
        <section className="process wrap" id="how-it-works">
          <h2>How it works</h2>
          <div className="steps">
            {steps.map(([Icon, title, body], i) => (
              <article key={title}>
                <div className="stepIcon">
                  <Icon />
                  <b>0{i + 1}</b>
                </div>
                <h3>{title}</h3>
                <p>{body}</p>
              </article>
            ))}
          </div>
        </section>
        <section className="faq wrap" id="faq">
          <div>
            <h2>
              Frequently asked <br />
              questions
            </h2>
            <Link className="inline" to="/demo/dashboard">
              Explore the demo <ArrowRight size={17} />
            </Link>
          </div>
          <div>
            {faqs.map(([q, a]) => (
              <details key={q}>
                <summary>
                  {q}
                  <Plus size={20} />
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>
      <footer>
        <div className="wrap">
          <Brand />
          <span>
            <MapPin size={15} /> Built in Pune by{" "}
            <a href="https://github.com/jagdaleaditya">Aditya Jagdale</a>
          </span>
          <a href="https://github.com/jagdaleaditya/CivicPulseAI">
            View source <ArrowUpRight size={16} />
          </a>
        </div>
      </footer>
    </div>
  );
}
