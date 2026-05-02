import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navigate = useNavigate();
  const email = localStorage.getItem("email");

  // AUTH CHECK
  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/");
      return;
    }

    fetch("https://projectmanager-knz5.onrender.com/auth/me", {
      method: "GET",
      headers: { Authorization: token }
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.user) setUser(data.user);
        else {
          localStorage.removeItem("token");
          navigate("/");
        }
      });
  }, []);

  // FETCH PROJECTS
  useEffect(() => {
    const fetchProjects = async () => {
      const res = await fetch("https://projectmanager-knz5.onrender.com/allprojects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email })
      });

      const data = await res.json();
      if (res.ok) setProjects(data);
    };

    if (email) fetchProjects();
  }, [email]);

  // FETCH ALL TASKS
  useEffect(() => {
    const fetchTasks = async () => {
      let all = [];

      for (let p of projects) {
        const res = await fetch(
          `https://projectmanager-knz5.onrender.com/tasks/${p._id || p.id}`
        );
        const data = await res.json();
        all = [...all, ...data];
      }

      setTasks(all);
    };

    if (projects.length > 0) fetchTasks();
  }, [projects]);

  const logout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  // 🔥 helpers
  const getProjectTasks = (projectId) =>
    tasks.filter((t) => t.projectId === projectId);

  const getCompleted = (projectId) =>
    tasks.filter(
      (t) => t.projectId === projectId && t.status === "completed"
    ).length;

  const getProgress = (projectId) => {
    const total = getProjectTasks(projectId).length;
    const completed = getCompleted(projectId);

    if (total === 0) return 0;
    return Math.round((completed / total) * 100);
  };

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(
    (t) => t.status === "completed"
  ).length;

  return (
    <div className="h-screen flex bg-gray-100">

      {/* SIDEBAR */}
      <div
        className={`fixed md:static w-64 h-full bg-indigo-600 text-white p-5
        transform transition-transform duration-300
        ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
        md:translate-x-0`}
      >
        <button
          className="md:hidden mb-4"
          onClick={() => setSidebarOpen(false)}
        >
          ✕
        </button>

        <h2 className="text-xl font-bold mb-6">Task Manager</h2>

        <button onClick={() => navigate("/projects")} className="mb-3">
          📁 Projects
        </button>

        <button onClick={logout} className="mt-10 bg-red-500 px-3 py-1 rounded w-full">
          Logout
        </button>
      </div>

      {/* MAIN */}
      <div className="flex-1 p-6 overflow-y-auto">

        {/* HEADER */}
        <div className="flex justify-between mb-6">
          <h1 className="text-2xl font-bold">
            Welcome {user?.email}
          </h1>

          <button className="md:hidden text-2xl" onClick={() => setSidebarOpen(true)}>
            ☰
          </button>
        </div>

        {/* STATS */}
        <div className="grid md:grid-cols-3 gap-4 mb-6">

          <div className="bg-white p-4 shadow rounded">
            <p>Projects</p>
            <p className="text-2xl font-bold">{projects.length}</p>
          </div>

          <div className="bg-white p-4 shadow rounded">
            <p>Tasks</p>
            <p className="text-2xl font-bold">{totalTasks}</p>
          </div>

          <div className="bg-white p-4 shadow rounded">
            <p>Completed</p>
            <p className="text-2xl font-bold">{completedTasks}</p>
          </div>

        </div>

        {/* PROJECTS */}
        <h2 className="text-xl font-bold mb-3">Your Projects</h2>

        <div className="grid md:grid-cols-2 gap-4">

          {projects.map((project) => {
            const progress = getProgress(project._id || project.id);

            return (
              <div
                key={project._id || project.id}
                className="bg-white p-4 shadow rounded cursor-pointer"
                onClick={() =>
                  navigate(`/project/${project._id || project.id}`)
                }
              >

                <h3 className="font-bold">{project.name}</h3>

                {/* PROGRESS BAR */}
                <div className="mt-3 bg-gray-200 h-2 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-green-500 transition-all"
                    style={{ width: `${progress}%` }}
                  />
                </div>

                <div className="flex justify-between text-sm mt-1 text-gray-600">
                  <span>{progress}% done</span>
                  <span>{getCompleted(project._id || project.id)}/{getProjectTasks(project._id || project.id).length}</span>
                </div>

              </div>
            );
          })}

        </div>

      </div>
    </div>
  );
}