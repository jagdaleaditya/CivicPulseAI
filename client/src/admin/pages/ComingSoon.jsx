import { Link } from "react-router-dom";
import {
  Construction,
  Rocket,
  Users,
  BarChart3,
  Settings,
  ArrowLeft,
  CheckCircle,
} from "lucide-react";

function ComingSoon() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950 flex items-center justify-center px-6 py-12">
      <div className="max-w-xl w-full rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl shadow-2xl p-8">

        {/* Icon */}
        <div className="flex justify-center">
          <div className="p-3.5 rounded-full bg-blue-500/20">
            <Construction className="w-8 h-8 text-blue-400" />
          </div>
        </div>

        {/* Heading */}
        <h1 className="text-2xl font-semibold text-center text-white mt-5">
          Coming Soon
        </h1>

        <p className="text-center text-slate-400 mt-2.5 text-sm leading-relaxed">
          This module is under development and will ship in the next version of{" "}
          <span className="text-blue-400 font-medium">CivicPulse AI</span>.
        </p>

        {/* Planned Features */}
        <div className="mt-8">
          <h2 className="text-sm font-semibold text-slate-300 mb-4 flex items-center gap-1.5 uppercase tracking-wide">
            <Rocket className="text-blue-400 h-3.5 w-3.5" />
            Planned Features
          </h2>

          <div className="grid sm:grid-cols-3 gap-3">
            <div className="rounded-xl bg-white/5 border border-white/10 p-4 hover:border-blue-400/40 transition">
              <Users className="text-blue-400 mb-2" size={20} />
              <h3 className="text-white text-sm font-medium">Users</h3>
              <p className="text-slate-500 text-xs mt-1">
                Manage citizens & admins.
              </p>
            </div>

            <div className="rounded-xl bg-white/5 border border-white/10 p-4 hover:border-blue-400/40 transition">
              <BarChart3 className="text-green-400 mb-2" size={20} />
              <h3 className="text-white text-sm font-medium">Reports</h3>
              <p className="text-slate-500 text-xs mt-1">
                Analytics & AI insights.
              </p>
            </div>

            <div className="rounded-xl bg-white/5 border border-white/10 p-4 hover:border-blue-400/40 transition">
              <Settings className="text-yellow-400 mb-2" size={20} />
              <h3 className="text-white text-sm font-medium">Settings</h3>
              <p className="text-slate-500 text-xs mt-1">
                Platform configuration.
              </p>
            </div>
          </div>
        </div>

        {/* Progress */}
        <div className="mt-8">
          <h2 className="text-sm font-semibold text-slate-300 mb-3 uppercase tracking-wide">
            Development Progress
          </h2>

          <div className="space-y-2 text-sm">
            <div className="flex justify-between items-center text-slate-300">
              <span>Core Platform</span>
              <CheckCircle className="text-green-400 h-4 w-4" />
            </div>
            <div className="flex justify-between items-center text-slate-300">
              <span>AI Complaint Analysis</span>
              <CheckCircle className="text-green-400 h-4 w-4" />
            </div>
            <div className="flex justify-between items-center text-slate-300">
              <span>Admin Dashboard</span>
              <CheckCircle className="text-green-400 h-4 w-4" />
            </div>
            <div className="flex justify-between items-center text-slate-400">
              <span>Users Module</span>
              <span className="text-yellow-400 text-xs">Coming Soon</span>
            </div>
            <div className="flex justify-between items-center text-slate-400">
              <span>Reports Module</span>
              <span className="text-yellow-400 text-xs">Coming Soon</span>
            </div>
            <div className="flex justify-between items-center text-slate-400">
              <span>Settings Module</span>
              <span className="text-yellow-400 text-xs">Coming Soon</span>
            </div>
          </div>
        </div>

        {/* Back Button */}
        <div className="mt-8 text-center">
          <Link
            to="/admin/dashboard"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 transition text-white text-sm font-medium"
          >
            <ArrowLeft size={16} />
            Back to Dashboard
          </Link>
        </div>

      </div>
    </div>
  );
}

export default ComingSoon;