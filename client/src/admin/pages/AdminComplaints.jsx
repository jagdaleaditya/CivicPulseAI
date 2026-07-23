import { useEffect, useState } from "react";
import AdminNavbar from "../components/AdminNavbar";
import AdminSidebar from "../components/AdminSidebar";
import adminApi from "../services/adminApi";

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

      setComplaints(res.data);
      setFilteredComplaints(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  const filterComplaints = () => {
    let data = [...complaints];

    if (search !== "") {
      data = data.filter((complaint) =>
        complaint.title.toLowerCase().includes(search.toLowerCase())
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
    }
  };

  return (
    <div style={{ display: "flex" }}>
      <AdminSidebar />

      <div style={{ flex: 1 }}>
        <AdminNavbar />

        <div style={{ padding: "25px" }}>
          <h1>Manage Complaints</h1>

          <br />

          <input
            type="text"
            placeholder="Search Complaint..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
          </select>

          <br />
          <br />

          <table
            border="1"
            cellPadding="10"
            width="100%"
            style={{ borderCollapse: "collapse" }}
          >
            <thead>
              <tr>
                <th>ID</th>
                <th>Title</th>
                <th>Category</th>
                <th>Status</th>
                <th>User</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredComplaints.map((complaint) => (
                <tr key={complaint.id}>
                  <td>{complaint.id}</td>

                  <td>{complaint.title}</td>

                  <td>{complaint.category}</td>

                  <td>{complaint.status}</td>

                  <td>{complaint.user_name}</td>

                  <td>
                    <button
                      onClick={() =>
                        updateStatus(
                          complaint.id,
                          "Resolved"
                        )
                      }
                    >
                      Resolve
                    </button>

                    <button
                      onClick={() =>
                        updateStatus(
                          complaint.id,
                          "In Progress"
                        )
                      }
                    >
                      In Progress
                    </button>

                    <button
                      onClick={() =>
                        deleteComplaint(complaint.id)
                      }
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}

              {filteredComplaints.length === 0 && (
                <tr>
                  <td colSpan="6">
                    No Complaints Found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default AdminComplaints;