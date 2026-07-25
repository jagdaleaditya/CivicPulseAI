import { useEffect, useState } from "react";
import AdminNavbar from "../components/AdminNavbar";
import AdminSidebar from "../components/AdminSidebar";
import adminApi from "../services/adminApi";
import {
  Search,
  Trash2,
  Eye,
  CircleCheck,
  Loader,
  AlertCircle,
  MapPin,
  Building2,
  User,
  Inbox,
} from "lucide-react";

function AdminComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [filteredComplaints, setFilteredComplaints] = useState([]);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  useEffect(() => {
    fetchComplaints();
  }, []);

  useEffect(() => {
    filterComplaints();
  }, [search, statusFilter, complaints]);

  const fetchComplaints = async () => {
    try {
      const res = await adminApi.get("/complaints");

      setComplaints(res.data.complaints);
      setFilteredComplaints(res.data.complaints);
    } catch (error) {
      console.error(error);
    }
  };

  const filterComplaints = () => {
    let data = [...complaints];

    if (search !== "") {
      data = data.filter(
        (complaint) =>
          complaint.title.toLowerCase().includes(search.toLowerCase()) ||
          complaint.citizen.toLowerCase().includes(search.toLowerCase()) ||
          complaint.category.toLowerCase().includes(search.toLowerCase())
      );
    }

    if (statusFilter !== "") {
      data = data.filter(
        (complaint) => complaint.status === statusFilter
      );
    }

    setFilteredComplaints(data);
  };

  const updateStatus = async (id, status) => {
    try {
      await adminApi.put(`/complaints/${id}`, {
        status,
      });

      fetchComplaints();
    } catch (error) {
      console.error(error);
      alert("Update status API not implemented yet.");
    }
  };

  const deleteComplaint = async (id) => {
    const confirmDelete = window.confirm(
      "Delete this complaint?"
    );

    if (!confirmDelete) return;

    try {
      await adminApi.delete(`/complaints/${id}`);

      fetchComplaints();
    } catch (error) {
      console.error(error);
      alert("Delete API not implemented yet.");
    }
  };

  const statusBadge = (status) => {
    const styles = {
      Pending: "bg-yellow-50 text-yellow-700 ring-yellow-600/20",
      "In Progress": "bg-blue-50 text-blue-700 ring-blue-600/20",
      Resolved: "bg-green-50 text-green-700 ring-green-600/20",
      Rejected: "bg-red-50 text-red-700 ring-red-600/20",
    };
    return (
      <span
        className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${
          styles[status] || "bg-gray-50 text-gray-700 ring-gray-600/20"
        }`}
      >
        {status}
      </span>
    );
  };

  const priorityBadge = (priority) => {
    const styles = {
      High: "bg-red-50 text-red-700 ring-red-600/20",
      Medium: "bg-orange-50 text-orange-700 ring-orange-600/20",
      Low: "bg-green-50 text-green-700 ring-green-600/20",
    };
    return (
      <span
        className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${
          styles[priority] || "bg-gray-50 text-gray-700 ring-gray-600/20"
        }`}
      >
        {priority || "-"}
      </span>
    );
  };

  const departmentEmoji = {
    "Public Works": "🏢",
    "Water Supply": "💧",
    Electricity: "⚡",
    Traffic: "🚦",
    Parks: "🌳",
  };

  const departmentBadge = (department) => {
    if (!department) {
      return <span className="text-sm text-gray-400">-</span>;
    }
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-700 ring-1 ring-inset ring-gray-300/50">
        <span>{departmentEmoji[department] || <Building2 className="h-3 w-3" />}</span>
        {department}
      </span>
    );
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <AdminSidebar />

      <div className="flex-1">
        <AdminNavbar />

        <div className="mx-auto max-w-7xl px-6 py-8 sm:px-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-2xl font-semibold tracking-tight text-gray-900">
              Manage Complaints
            </h1>
            <p className="mt-1.5 text-sm text-gray-500">
              Monitor, manage and resolve citizen complaints efficiently.
            </p>
          </div>

          {/* Search & filter bar */}
          <div className="mb-6 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by title, citizen, or category..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2.5 pl-10 pr-4 text-sm text-gray-900
                    placeholder-gray-400 outline-none transition-all duration-200
                    focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm font-medium text-gray-700
                  outline-none transition-all duration-200 focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100
                  sm:w-52"
              >
                <option value="">All Status</option>
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
              </select>

              {/* Future-ready: Category / Priority filters can slot in here */}
            </div>
          </div>

          {/* Table */}
          <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
            {filteredComplaints.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[1240px] table-fixed text-left text-sm">
                  <colgroup>
                    <col className="w-[60px]" />
                    <col className="w-[140px]" />
                    <col className="w-[190px]" />
                    <col className="w-[220px]" />
                    <col className="w-[120px]" />
                    <col className="w-[100px]" />
                    <col className="w-[160px]" />
                    <col className="w-[110px]" />
                    <col className="w-[160px]" />
                    <col className="w-[110px]" />
                    <col className="w-[160px]" />
                  </colgroup>
                  <thead className="sticky top-0 bg-gray-50">
                    <tr>
                      <th className="px-5 py-3 text-xs font-medium uppercase tracking-wide text-gray-500">
                        ID
                      </th>
                      <th className="px-5 py-3 text-xs font-medium uppercase tracking-wide text-gray-500">
                        Citizen
                      </th>
                      <th className="px-5 py-3 text-xs font-medium uppercase tracking-wide text-gray-500">
                        Email
                      </th>
                      <th className="px-5 py-3 text-xs font-medium uppercase tracking-wide text-gray-500">
                        Title
                      </th>
                      <th className="px-5 py-3 text-xs font-medium uppercase tracking-wide text-gray-500">
                        Category
                      </th>
                      <th className="px-5 py-3 text-xs font-medium uppercase tracking-wide text-gray-500">
                        Priority
                      </th>
                      <th className="px-5 py-3 text-xs font-medium uppercase tracking-wide text-gray-500">
                        Department
                      </th>
                      <th className="px-5 py-3 text-xs font-medium uppercase tracking-wide text-gray-500">
                        Status
                      </th>
                      <th className="px-5 py-3 text-xs font-medium uppercase tracking-wide text-gray-500">
                        Location
                      </th>
                      <th className="px-5 py-3 text-xs font-medium uppercase tracking-wide text-gray-500">
                        Created
                      </th>
                      <th className="px-5 py-3 text-xs font-medium uppercase tracking-wide text-gray-500">
                        Actions
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100">
                    {filteredComplaints.map((complaint, idx) => (
                      <tr
                        key={complaint.id}
                        className={`transition-colors hover:bg-gray-50 ${
                          idx % 2 === 1 ? "bg-gray-50/40" : "bg-white"
                        }`}
                      >
                        <td className="px-5 py-4 align-middle font-medium text-gray-500">
                          #{complaint.id}
                        </td>
                        <td className="px-5 py-4 align-middle">
                          <div className="flex items-center gap-1.5 truncate font-medium text-gray-900">
                            <User className="h-3.5 w-3.5 shrink-0 text-gray-400" />
                            <span className="truncate">{complaint.citizen}</span>
                          </div>
                        </td>
                        <td className="px-5 py-4 align-middle text-gray-500">
                          <span className="block truncate">{complaint.email}</span>
                        </td>
                        <td className="px-5 py-4 align-middle font-medium text-gray-900">
                          <span className="line-clamp-1" title={complaint.title}>
                            {complaint.title}
                          </span>
                        </td>
                        <td className="px-5 py-4 align-middle capitalize text-gray-600">
                          <span className="block truncate">{complaint.category}</span>
                        </td>
                        <td className="px-5 py-4 align-middle">
                          {priorityBadge(complaint.priority)}
                        </td>
                        <td className="px-5 py-4 align-middle">
                          {departmentBadge(complaint.department)}
                        </td>
                        <td className="px-5 py-4 align-middle">
                          {statusBadge(complaint.status)}
                        </td>
                        <td className="px-5 py-4 align-middle">
                          <div className="flex items-center gap-1.5 text-gray-500">
                            <MapPin className="h-3.5 w-3.5 shrink-0 text-gray-400" />
                            <span className="truncate">{complaint.location}</span>
                          </div>
                        </td>
                        <td className="px-5 py-4 align-middle whitespace-nowrap text-gray-500">
                          {new Date(complaint.created_at).toLocaleDateString(
                            undefined,
                            { year: "numeric", month: "short", day: "numeric" }
                          )}
                        </td>
                        <td className="px-5 py-4 align-middle">
                          <div className="flex items-center gap-2">
                            <button
                              title="View"
                              className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-500
                                transition-all duration-150 hover:scale-105 hover:bg-gray-100 hover:text-gray-700"
                            >
                              <Eye className="h-4 w-4" />
                            </button>

                            <button
                              onClick={() => updateStatus(complaint.id, "In Progress")}
                              title="Mark In Progress"
                              className="flex h-8 w-8 items-center justify-center rounded-lg text-blue-600
                                transition-all duration-150 hover:scale-105 hover:bg-blue-50"
                            >
                              <Loader className="h-4 w-4" />
                            </button>

                            <button
                              onClick={() => updateStatus(complaint.id, "Resolved")}
                              title="Mark Resolved"
                              className="flex h-8 w-8 items-center justify-center rounded-lg text-green-600
                                transition-all duration-150 hover:scale-105 hover:bg-green-50"
                            >
                              <CircleCheck className="h-4 w-4" />
                            </button>

                            <button
                              onClick={() => deleteComplaint(complaint.id)}
                              title="Delete"
                              className="flex h-8 w-8 items-center justify-center rounded-lg text-red-600
                                transition-all duration-150 hover:scale-105 hover:bg-red-50"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-100">
                  <Inbox className="h-6 w-6 text-gray-400" />
                </div>
                <p className="mt-4 text-sm font-medium text-gray-900">
                  No complaints found
                </p>
                <p className="mt-1 text-sm text-gray-500">
                  Try adjusting your search or filter criteria.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminComplaints;
