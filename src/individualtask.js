import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

export default function IndividualTask() {
  const { projectId, taskid } = useParams();
  const navigate = useNavigate();

  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);

  const userEmail = localStorage.getItem("email");

  // FETCH SINGLE TASK
  useEffect(() => {
    const fetchTask = async () => {
      try {
        setLoading(true);

        const res = await fetch(
          `https://projectmanager-knz5.onrender.com/individual/${taskid}`
        );

        const data = await res.json();
        setTask(data);
      } catch (err) {
        console.log(err);
      } finally {
        setLoading(false);
      }
    };

    fetchTask();
  }, [taskid]);

  // MARK COMPLETE (UPDATE STATUS)
  const completeTask = async () => {
    try {
      const res = await fetch(
        `https://projectmanager-knz5.onrender.com/tasks/update/${taskid}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            status: "completed"
          })
        }
      );

      const data = await res.json();

      if (res.ok) {
        setTask((prev) => ({
          ...prev,
          status: "completed"
        }));
      }
    } catch (err) {
      console.log(err);
    }
  };

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <p className="text-lg font-semibold text-gray-600">
          Loading task...
        </p>
      </div>
    );
  }

  if (!task) {
    return (
      <div className="h-screen flex items-center justify-center">
        <p className="text-red-500 font-semibold">Task not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">

      {/* HEADER */}
      <div className="flex items-center justify-between mb-6">

        <button
          onClick={() => navigate(-1)}
          className="bg-gray-300 hover:bg-gray-400 px-4 py-2 rounded"
        >
          ← Back
        </button>

        <h1 className="text-2xl font-bold">Task Details</h1>

        <div />
      </div>

      {/* TASK CARD */}
      <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-lg p-6">

        <h2 className="text-2xl font-bold mb-2">
          {task.title}
        </h2>

        <p className="text-gray-600 mb-4">
          {task.description || "No description provided"}
        </p>

        <div className="space-y-2 text-sm">

          <p><b>Assigned To:</b> {task.assignedTo}</p>
          <p><b>Created By:</b> {task.createdBy}</p>

          <p>
            <b>Status:</b>{" "}
            <span
              className={`px-2 py-1 rounded ${
                task.status === "completed"
                  ? "bg-green-100 text-green-700"
                  : "bg-yellow-100 text-yellow-700"
              }`}
            >
              {task.status}
            </span>
          </p>

          <p><b>Task ID:</b> {task._id}</p>

        </div>

        {/* COMPLETE BUTTON */}
        {task.assignedTo === userEmail && task.status !== "completed" && (
          <button
            onClick={completeTask}
            className="mt-6 w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-xl font-semibold"
          >
            ✔ Mark as Complete
          </button>
        )}

        {/* COMPLETED STATE */}
        {task.status === "completed" && (
          <div className="mt-6 w-full bg-green-100 text-green-700 py-3 rounded-xl text-center font-semibold">
            Task Completed ✅
          </div>
        )}

      </div>
    </div>
  );
}