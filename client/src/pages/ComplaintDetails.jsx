import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api/api";

function ComplaintDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchComplaint();
  }, []);
  const handleDelete = async () => {
  const confirmDelete = window.confirm(
    "Are you sure you want to delete this complaint?"
  );

  if (!confirmDelete) {
    return;
  }

  try {
    const token = localStorage.getItem("token");

    const response = await api.delete(`/complaints/${id}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    alert(response.data.message);

    navigate("/my-complaints");
  } catch (err) {
    alert(
      err.response?.data?.message ||
      "Failed to delete complaint."
    );
  }
};

  const fetchComplaint = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await api.get(`/complaints/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setComplaint(response.data.complaint);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load complaint."
      );
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <h2>Loading...</h2>;
  }

  if (error) {
    return <h2>{error}</h2>;
  }

  return (
    <div
      style={{
        maxWidth: "800px",
        margin: "30px auto",
        padding: "20px",
      }}
    >
      <h1>{complaint.title}</h1>

      {complaint.image && (
        <img
          src={`http://localhost:5000/uploads/${complaint.image}`}
          alt="Complaint"
          width="350"
          style={{
            borderRadius: "10px",
            marginBottom: "20px",
          }}
        />
      )}

      <p>
        <strong>Description:</strong> {complaint.description}
      </p>

      <p>
        <strong>Category:</strong> {complaint.category}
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

      {complaint.updated_at && (
        <p>
          <strong>Updated:</strong>{" "}
          {new Date(complaint.updated_at).toLocaleString()}
        </p>
      )}

      <br />

      {complaint.status === "Pending" && (
        <button
          onClick={() => navigate(`/edit-complaint/${complaint.id}`)}
        >
          Edit Complaint
        </button>
      )}

    <button
  onClick={handleDelete}
  style={{
    marginLeft: "10px",
    backgroundColor: "#dc3545",
    color: "white",
    border: "none",
    padding: "8px 14px",
    borderRadius: "5px",
    cursor: "pointer",
  }}
>
  Delete Complaint
</button>

      <button
        onClick={() => navigate("/my-complaints")}
        style={{ marginLeft: "10px" }}
      >
        Back
      </button>
    </div>
  );
}

export default ComplaintDetails;