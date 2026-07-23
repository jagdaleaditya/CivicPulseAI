import { useEffect, useState } from "react";
import AdminNavbar from "../components/AdminNavbar";
import AdminSidebar from "../components/AdminSidebar";
import adminApi from "../services/adminApi";

function AdminDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const res = await adminApi.get("/dashboard");
      setDashboard(res.data);
    } catch (error) {
      console.error("Dashboard Error:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <h2>Loading Dashboard...</h2>;
  }

  return (
    <div style={{ display: "flex" }}>
      <AdminSidebar />

      <div style={{ flex: 1 }}>
        <AdminNavbar />

        <div style={{ padding: "30px" }}>
          <h1>Admin Dashboard</h1>

          <hr />

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(4,1fr)",
              gap: "20px",
              marginTop: "30px",
            }}
          >
            <div style={cardStyle}>
              <h3>Total Complaints</h3>
              <h2>{dashboard?.totalComplaints ?? 0}</h2>
            </div>

            <div style={cardStyle}>
              <h3>Pending</h3>
              <h2>{dashboard?.pendingComplaints ?? 0}</h2>
            </div>

            <div style={cardStyle}>
              <h3>Resolved</h3>
              <h2>{dashboard?.resolvedComplaints ?? 0}</h2>
            </div>

            <div style={cardStyle}>
              <h3>Total Users</h3>
              <h2>{dashboard?.totalUsers ?? 0}</h2>
            </div>
          </div>

          <div style={{ marginTop: "50px" }}>
            <h2>Recent Complaints</h2>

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
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>

              <tbody>
                {dashboard?.recentComplaints?.length > 0 ? (
                  dashboard.recentComplaints.map((complaint) => (
                    <tr key={complaint.id}>
                      <td>{complaint.id}</td>
                      <td>{complaint.title}</td>
                      <td>{complaint.status}</td>
                      <td>{complaint.created_at}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4">No Complaints Found</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

const cardStyle = {
  padding: "20px",
  border: "1px solid #ddd",
  borderRadius: "8px",
  textAlign: "center",
};

export default AdminDashboard;