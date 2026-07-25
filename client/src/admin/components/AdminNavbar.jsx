import { useNavigate } from "react-router-dom";
import { LogOut, ShieldCheck } from "lucide-react";

function AdminNavbar() {
  const navigate = useNavigate();

  const admin = JSON.parse(localStorage.getItem("admin"));

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("admin");

    navigate("/admin/login");
  };

  return (
    <div className="flex h-[70px] items-center justify-between border-b border-gray-200 bg-white px-8">
      <div className="flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-900">
          <ShieldCheck className="h-4 w-4 text-white" />
        </div>
        <h2 className="text-base font-semibold tracking-tight text-gray-900">
          CivicPulse AI
        </h2>
      </div>

      <div className="flex items-center gap-4">
        <span className="text-sm text-gray-500">
          Welcome, <strong className="font-semibold text-gray-900">{admin?.name || "Administrator"}</strong>
        </span>

        <button
          onClick={handleLogout}
          className="flex items-center gap-1.5 rounded-lg border border-gray-200 px-3.5 py-2 text-sm font-medium
            text-gray-600 transition-all duration-150 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
        >
          <LogOut className="h-3.5 w-3.5" />
          Logout
        </button>
      </div>
    </div>
  );
}

export default AdminNavbar;