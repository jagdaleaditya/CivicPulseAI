import { Link } from "react-router-dom";
export default function Brand() {
  return (
    <Link to="/#home" className="brand">
      <img alt="" width="37" height="41" src="/favicon.svg" />
      CivicPulse<span>AI</span>
    </Link>
  );
}
