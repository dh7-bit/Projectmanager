import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

export default function Individual() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);

  const [taskForm, setTaskForm] = useState({
    title: "",
    description: "",
    assignedTo: ""
  });

  const userEmail = localStorage.getItem("email");

  // GET PROJECT DETAILS
  useEffect(() => {
    const fetchProject = async () => {
      try {
        const res = await fetch(`https://projectmanager-knz5.onrender.com/projects/${id}`);
        const data = await res.json();

        setProject(data);
      } catch (err) {
        console.log(err);
      }
    };

    fetchProject();
    fetchTasks();
  }, [id]);

  // GET TASKS
  const fetchTasks = async () => {
    try {
      const res = await fetch(`https://projectmanager-knz5.onrender.com/tasks/${id}`);
      const data = await res.json();

      setTasks(data);
    } catch (err) {
      console.log(err);
    }
  };

  // CREATE TASK (ADMIN ONLY)
  const createTask = async () => {
    if (!taskForm.title) return;

    const res = await fetch("https://projectmanager-knz5.onrender.com/tasks", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        projectId: id,
        title: taskForm.title,
        description: taskForm.description,
        assignedTo: taskForm.assignedTo,
        createdBy: userEmail
      })
    });

    const data = await res.json();

    if (res.ok) {
      alert("Task created");

      setTasks([
        ...tasks,
        {
          _id: data.taskId,
          title: taskForm.title,
          description: taskForm.description,
          assignedTo: taskForm.assignedTo,
          status: "pending"
        }
      ]);

      setTaskForm({ title: "", description: "", assignedTo: "" });
    }
  };
  if (!project) {
    return <div className="p-6">Loading project...</div>;
  }

  const isAdmin = project.adminEmail === userEmail;

  return (
    <div className="p-6 bg-gray-100 min-h-screen">

      {/* HEADER */}
      <div className="flex justify-between items-center mb-6">

        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate("/projects")}
            className="bg-gray-300 px-3 py-1 rounded"
          >
            ← Back
          </button>

          <h1 className="text-2xl font-bold">{project.name}</h1>
        </div>

      </div>

      {/* PROJECT INFO */}
      <div className="bg-white p-4 rounded shadow mb-4">

        <p><b>Project ID:</b> {project._id}</p>
        <p><b>Admin:</b> {project.adminEmail}</p>
        <p><b>Members:</b> {project.members?.join(", ")}</p>

      </div>

      {/* TASK CREATE (ONLY ADMIN) */}
      {isAdmin && (
        <div className="bg-white p-4 rounded shadow mb-4">

          <h2 className="font-bold mb-2">Create Task</h2>

          <input
            className="border p-2 w-full mb-2"
            placeholder="Task Title"
            value={taskForm.title}
            onChange={(e) =>
              setTaskForm({ ...taskForm, title: e.target.value })
            }
          />

          <input
            className="border p-2 w-full mb-2"
            placeholder="Description"
            value={taskForm.description}
            onChange={(e) =>
              setTaskForm({ ...taskForm, description: e.target.value })
            }
          />

          <input
            className="border p-2 w-full mb-2"
            placeholder="Assign To (email)"
            value={taskForm.assignedTo}
            onChange={(e) =>
              setTaskForm({ ...taskForm, assignedTo: e.target.value })
            }
          />

          <button
            onClick={createTask}
            className="bg-green-500 text-white px-4 py-2 rounded"
          >
            Create Task
          </button>

        </div>
      )}

      {/* TASK LIST */}
      <div className="grid md:grid-cols-2 gap-4">

        {tasks.map((task) => (
          <div key={task._id} className="bg-white p-4 shadow rounded" onClick={()=>navigate(`/project/${id}/tasks/${task._id}`)}>

            <h3 className="font-bold">{task.title}</h3>
            <p className="text-sm">{task.description}</p>

            <p className="text-sm text-gray-500">
              Assigned: {task.assignedTo}
            </p>

            <p className="text-sm text-gray-500">
              Status: {task.status}
            </p>

       

          </div>
        ))}

      </div>

    </div>
  );
}