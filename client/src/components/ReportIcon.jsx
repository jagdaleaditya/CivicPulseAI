import {
  Lightbulb,
  Zap,
  Construction,
  Trash2,
  Droplets,
  Waves,
  TrafficCone,
  Trees,
  Building2,
} from "lucide-react";
export default function ReportIcon({ category }) {
  const Icon =
    {
      street_light: Lightbulb,
      electricity: Zap,
      road_damage: Construction,
      pothole: Construction,
      garbage: Trash2,
      water_leakage: Droplets,
      drainage: Waves,
      traffic: TrafficCone,
      public_property: Trees,
    }[category] || Building2;
  return (
    <span className={"report-icon " + category}>
      <Icon size={21} />
    </span>
  );
}
