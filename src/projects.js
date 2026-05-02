import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    name: "",
    adminEmail: localStorage.getItem('email')||"",
    members: ""
  });

  const navigate = useNavigate();
   // check auth
  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/");
      return;
    }

    fetch("https://projectmanager-knz5.onrender.com/auth/me", {
      method: "GET",
      headers: {
        Authorization: token
      }
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.user) {
           localStorage.setItem('email',data.user.email)
        } else {
          localStorage.removeItem("token");
          navigate("/");
        }
      });
  }, []);

  const fetchProjects = async () => {
  const email = localStorage.getItem("email");

  try {
    const res = await fetch("https://projectmanager-knz5.onrender.com/allprojects", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ email })
    });

    const data = await res.json();

    if (res.ok) {
      setProjects(data);
    } else {
      alert(data.error);
    }
  } catch (err) {
    alert("Server error");
  }
};
useEffect(()=>{
fetchProjects()
},[])
  const createProject = async () => {
  if (!form.name || !form.adminEmail) return;

  try {
    const res = await fetch("https://projectmanager-knz5.onrender.com/projects", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        name: form.name,
        adminEmail: form.adminEmail,
        members: form.members
          ? form.members.split(",").map((m) => m.trim())
          : []
      })
    });

    const data = await res.json();

    if (res.ok) {
      alert("Project created successfully!");

      // optional: add to UI instantly (NO GET API)
      setProjects([
        ...projects,
        {
          id: data.projectId,
          name: form.name,
          adminEmail: form.adminEmail,
          members: form.members
            ? form.members.split(",").map((m) => m.trim())
            : []
        }
      ]);

      setForm({ name: "", adminEmail: "", members: "" });
      setShowForm(false);
      fetchProjects();
    } else {
      alert(data.error || "Failed to create project");
    }
  } catch (err) {
    alert("Server error");
  }
};
  return (
    <div className="p-6 bg-gray-100 min-h-screen">

      {/* HEADER */}
      <div className="flex justify-between items-center mb-6">

        {/* LEFT SIDE: BACK BUTTON + TITLE */}
        <div className="flex items-center gap-3">

          <button
            onClick={() => navigate("/dashboard")}
            className="bg-gray-300 hover:bg-gray-400 px-3 py-1 rounded"
          >
            ← Back
          </button>

          <h1 className="text-2xl font-bold">Projects</h1>
        </div>

        {/* CREATE BUTTON */}
        <button
          onClick={() => setShowForm(true)}
          className="bg-indigo-600 text-white px-4 py-2 rounded"
        >
          + Create Project
        </button>

      </div>

      {/* CREATE FORM */}
      {showForm && (
        <div className="bg-white p-4 shadow rounded mb-6">

          <h2 className="font-bold mb-3">Create New Project</h2>

          <input
            className="border p-2 w-full mb-2"
            placeholder="Project Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />

          <input
            className="border p-2 w-full mb-2"
            placeholder="Admin Email"
            value={form.adminEmail}
            onChange={(e) => setForm({ ...form, adminEmail: e.target.value })}
          />

          <input
            className="border p-2 w-full mb-2"
            placeholder="Team Emails (comma separated)"
            value={form.members}
            onChange={(e) => setForm({ ...form, members: e.target.value })}
          />

          <div className="flex gap-2">
            <button
              onClick={createProject}
              className="bg-green-500 text-white px-4 py-2 rounded"
            >
              Create
            </button>

            <button
              onClick={() => setShowForm(false)}
              className="bg-gray-400 text-white px-4 py-2 rounded"
            >
              Cancel
            </button>
          </div>

        </div>
      )}

      
{projects.map((p) => {

  const isAdmin = p.adminEmail === localStorage.getItem("email");

  return (
    <div
      key={p.id}
      className="bg-white p-4 shadow rounded cursor-pointer hover:shadow-lg"
      onClick={() => navigate(`/project/${p.id}`)}
    >

      <div className="flex justify-between items-center">
        <h2 className="font-bold text-lg">{p.name}</h2>

        <span className={`text-xs px-2 py-1 rounded ${
          isAdmin ? "bg-green-200 text-green-700" : "bg-blue-200 text-blue-700"
        }`}>
          {isAdmin ? "Admin" : "Member"}
        </span>
      </div>

      <p className="text-sm text-gray-600 mt-1">
        🆔 Project ID: {p.id}
      </p>

      <p className="text-sm text-gray-600">
        👨‍💼 Admin: {p.adminEmail}
      </p>

      <p className="text-sm text-gray-600">
        👥 Members: {p.members?.length || 0}
      </p>

    </div>
  );
})}
</div>
  )};