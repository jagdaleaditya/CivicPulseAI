import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";

function MyComplaints() {
  const navigate = useNavigate();

  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchComplaints();
  }, []);

  const fetchComplaints = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await api.get("/complaints/my", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setComplaints(response.data.complaints);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to fetch complaints."
      );
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <h2>Loading...</h2>;
  }

  return (
    <div
      style={{
        maxWidth: "900px",
        margin: "30px auto",
        padding: "20px",
      }}
    >
      <h1>My Complaints</h1>

      {error && <p style={{ color: "red" }}>{error}</p>}

      {complaints.length === 0 ? (
        <p>No complaints submitted yet.</p>
      ) : (
        complaints.map((complaint) => (
          <div
            key={complaint.id}
            style={{
              border: "1px solid #ccc",
              borderRadius: "10px",
              padding: "15px",
              marginBottom: "20px",
            }}
          >
            <h2>{complaint.title}</h2>

            <p>
              <strong>Category:</strong> {complaint.category}
            </p>

            <p>
              <strong>Description:</strong> {complaint.description}
            </p>

            <p>
              <strong>Location:</strong> {complaint.location}
            </p>

            <p>
              <strong>Status:</strong> {complaint.status}
            </p>

            <p>
              <strong>Priority:</strong> {complaint.priority}
            </p>

            <p>
              <strong>Created:</strong>{" "}
              {new Date(complaint.created_at).toLocaleString()}
            </p>

            {complaint.image && (
              <img
                src={`http://localhost:5000/uploads/${complaint.image}`}
                alt="Complaint"
                width="250"
                style={{
                  display: "block",
                  marginTop: "10px",
                  borderRadius: "8px",
                }}
              />
            )}

            <br />

            <button
              onClick={() => navigate(`/complaint/${complaint.id}`)}
            >
              View Details
            </button>
          </div>
        ))
      )}
    </div>
  );
}

export default MyComplaints;