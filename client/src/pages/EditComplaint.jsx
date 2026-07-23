// import { useEffect, useState } from "react";
// import { useNavigate, useParams } from "react-router-dom";
// import api from "../api/api";

// function EditComplaint() {
//   const { id } = useParams();
//   const navigate = useNavigate();

//   const [formData, setFormData] = useState({
//     title: "",
//     description: "",
//     category: "",
//     location: "",
//     image: null,
//   });

//   const [loading, setLoading] = useState(true);
//   const [saving, setSaving] = useState(false);
//   const [error, setError] = useState("");

//   useEffect(() => {
//     fetchComplaint();
//   }, []);

//   const fetchComplaint = async () => {
//     try {
//       const token = localStorage.getItem("token");

//       const response = await api.get(`/complaints/${id}`, {
//         headers: {
//           Authorization: `Bearer ${token}`,
//         },
//       });

//       const complaint = response.data.complaint;

//       setFormData({
//         title: complaint.title,
//         description: complaint.description,
//         category: complaint.category,
//         location: complaint.location,
//         image: null,
//       });
//     } catch (err) {
//       setError(
//         err.response?.data?.message || "Failed to load complaint."
//       );
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleChange = (e) => {
//     const { name, value, files } = e.target;

//     setFormData((prev) => ({
//       ...prev,
//       [name]: files ? files[0] : value,
//     }));
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();

//     try {
//       setSaving(true);
//       setError("");

//       const token = localStorage.getItem("token");

//       const data = new FormData();

//       data.append("title", formData.title);
//       data.append("description", formData.description);
//       data.append("category", formData.category);
//       data.append("location", formData.location);

//       if (formData.image) {
//         data.append("image", formData.image);
//       }

//       const response = await api.put(`/complaints/${id}`, data, {
//         headers: {
//           Authorization: `Bearer ${token}`,
//           "Content-Type": "multipart/form-data",
//         },
//       });

//       alert(response.data.message);

//       navigate("/my-complaints");
//     } catch (err) {
//       setError(
//         err.response?.data?.message ||
//         "Failed to update complaint."
//       );
//     } finally {
//       setSaving(false);
//     }
//   };

//   if (loading) {
//     return <h2>Loading...</h2>;
//   }

//   return (
//     <div
//       style={{
//         maxWidth: "700px",
//         margin: "40px auto",
//         padding: "20px",
//       }}
//     >
//       <h1>Edit Complaint</h1>

//       {error && (
//         <p style={{ color: "red" }}>{error}</p>
//       )}

//       <form onSubmit={handleSubmit}>

//         <div style={{ marginBottom: "15px" }}>
//           <label>Title</label>
//           <br />
//           <input
//             type="text"
//             name="title"
//             value={formData.title}
//             onChange={handleChange}
//             required
//           />
//         </div>

//         <div style={{ marginBottom: "15px" }}>
//           <label>Description</label>
//           <br />
//           <textarea
//             rows="5"
//             name="description"
//             value={formData.description}
//             onChange={handleChange}
//             required
//           />
//         </div>

//         <div style={{ marginBottom: "15px" }}>
//           <label>Category</label>
//           <br />
//           <select
//             name="category"
//             value={formData.category}
//             onChange={handleChange}
//             required
//           >
//             <option value="pothole">Pothole</option>
//             <option value="garbage">Garbage</option>
//             <option value="water_leakage">Water Leakage</option>
//             <option value="streetlight">Street Light</option>
//             <option value="road_damage">Road Damage</option>
//             <option value="drainage">Drainage</option>
//             <option value="other">Other</option>
//           </select>
//         </div>

//         <div style={{ marginBottom: "15px" }}>
//           <label>Location</label>
//           <br />
//           <input
//             type="text"
//             name="location"
//             value={formData.location}
//             onChange={handleChange}
//             required
//           />
//         </div>

//         <div style={{ marginBottom: "20px" }}>
//           <label>Upload New Image (Optional)</label>
//           <br />
//           <input
//             type="file"
//             name="image"
//             accept="image/*"
//             onChange={handleChange}
//           />
//         </div>

//         <button type="submit" disabled={saving}>
//           {saving ? "Updating..." : "Update Complaint"}
//         </button>

//         <button
//           type="button"
//           style={{ marginLeft: "10px" }}
//           onClick={() => navigate("/my-complaints")}
//         >
//           Cancel
//         </button>

//       </form>
//     </div>
//   );
// }

// export default EditComplaint;



import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import api from "../api/api";
import { ImagePlus, ArrowLeft, Save } from "lucide-react";

const CATEGORIES = [
  { value: "pothole", label: "Pothole" },
  { value: "garbage", label: "Garbage" },
  { value: "water_leakage", label: "Water Leakage" },
  { value: "streetlight", label: "Streetlight" },
  { value: "road_damage", label: "Road Damage" },
  { value: "drainage", label: "Drainage" },
  { value: "other", label: "Other" },
];

export default function EditComplaint() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    location: "",
  });
  const [imageFile, setImageFile] = useState(null);
  const [existingImage, setExistingImage] = useState(null);

  const [fetching, setFetching] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchComplaint = async () => {
      try {
        const response = await api.get(`/complaints/${id}`, {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        });

        const complaint = response.data.complaint;

        setFormData({
          title: complaint.title || "",
          description: complaint.description || "",
          category: complaint.category || "",
          location: complaint.location || "",
        });
        setExistingImage(complaint.image || null);
      } catch (err) {
        setError(
          err.response?.data?.message || "Failed to load complaint details."
        );
      } finally {
        setFetching(false);
      }
    };

    fetchComplaint();
  }, [id]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleFileChange = (e) => {
    if (e.target.files?.[0]) {
      setImageFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);

    try {
      const data = new FormData();
      data.append("title", formData.title);
      data.append("description", formData.description);
      data.append("category", formData.category);
      data.append("location", formData.location);
      if (imageFile) data.append("image", imageFile);

      await api.put(`/complaints/${id}`, data, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
          "Content-Type": "multipart/form-data",
        },
      });

      navigate("/my-complaints");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update complaint.");
    } finally {
      setSaving(false);
    }
  };

  if (fetching) {
    return (
      <section className="flex min-h-screen items-center justify-center bg-slate-950">
        <p className="text-sm text-slate-400">Loading complaint...</p>
      </section>
    );
  }

  return (
    <section className="relative min-h-screen overflow-hidden bg-slate-950 px-6 py-16">
      <div className="pointer-events-none absolute -top-40 left-1/4 h-[30rem] w-[30rem] rounded-full bg-blue-600/20 blur-[120px]" />

      <div className="relative mx-auto max-w-2xl">
        <Link
          to="/my-complaints"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-400 transition-colors hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to My Complaints
        </Link>

        <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-8 shadow-2xl shadow-black/40 backdrop-blur-xl sm:p-10">
          <h1 className="text-2xl font-semibold tracking-tight text-white">
            Edit Complaint
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Update the details below. Complaints can only be edited while
            still Pending.
          </p>

          <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">
                Title
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-white
                  placeholder-slate-500 outline-none transition-all duration-200
                  focus:border-blue-400/50 focus:bg-white/[0.06] focus:ring-2 focus:ring-blue-400/20"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">
                Description
              </label>
              <textarea
                name="description"
                rows={4}
                value={formData.description}
                onChange={handleChange}
                className="w-full resize-none rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-white
                  placeholder-slate-500 outline-none transition-all duration-200
                  focus:border-blue-400/50 focus:bg-white/[0.06] focus:ring-2 focus:ring-blue-400/20"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">
                Category
              </label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-white
                  outline-none transition-all duration-200 focus:border-blue-400/50 focus:bg-white/[0.06] focus:ring-2 focus:ring-blue-400/20"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat.value} value={cat.value} className="bg-slate-900">
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">
                Location
              </label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleChange}
                className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-white
                  placeholder-slate-500 outline-none transition-all duration-200
                  focus:border-blue-400/50 focus:bg-white/[0.06] focus:ring-2 focus:ring-blue-400/20"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">
                Image
              </label>

              {existingImage && !imageFile && (
                <p className="mb-2 text-xs text-slate-500">
                  Current file: {existingImage}
                </p>
              )}

              <label
                htmlFor="image"
                className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-white/15 bg-white/[0.02]
                  px-4 py-3 text-sm text-slate-400 transition-colors hover:border-blue-400/40 hover:text-slate-200"
              >
                <ImagePlus className="h-4 w-4" />
                {imageFile ? imageFile.name : "Upload a new image (optional)"}
              </label>
              <input
                id="image"
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/webp"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>

            {error && (
              <p className="text-sm font-medium text-red-400">{error}</p>
            )}

            <button
              type="submit"
              disabled={saving}
              className="group mt-2 flex w-full items-center justify-center gap-2 rounded-full bg-blue-500 py-3.5 text-sm font-semibold
                text-white shadow-lg shadow-blue-500/25 transition-all duration-200
                hover:bg-blue-400 hover:shadow-blue-400/30 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
