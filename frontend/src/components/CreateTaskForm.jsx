import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../api";

export default function CreateTaskForm({ members }) {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [assignedTo, setAssignedTo] = useState("");

  const createTaskMutation = useMutation({
    mutationFn: async (payload) => {
      const res = await api.post("/tasks", payload);
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["tasks"] });
      setTitle("");
      setDescription("");
      setAssignedTo("");
      setOpen(false);
    },
  });

  function onSubmit(e) {
    e.preventDefault();
    createTaskMutation.mutate({
      title,
      description,
      assignedTo: assignedTo || null,
    });
  }

  return (
    <div className="createTask">
      <button className="btn" onClick={() => setOpen((v) => !v)}>
        {open ? "Close" : "Create Task"}
      </button>

      {open && (
        <div className="popover">
          <div className="popoverHeader">New Task</div>

          <form className="form" onSubmit={onSubmit}>
            <label>
              Title
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Build members page"
                required
              />
            </label>

            <label>
              Description
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Optional details..."
                rows={3}
              />
            </label>

            <label>
              Assign to (optional)
              <select value={assignedTo} onChange={(e) => setAssignedTo(e.target.value)}>
                <option value="">Unassigned</option>
                {members.map((m) => (
                  <option key={m._id} value={m._id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </label>

            <button className="btn" disabled={createTaskMutation.isPending}>
              {createTaskMutation.isPending ? "Creating..." : "Create"}
            </button>

            {createTaskMutation.isError && (
              <div className="error">
                {createTaskMutation.error?.response?.data?.message ||
                  createTaskMutation.error?.message ||
                  "Error creating task"}
              </div>
            )}
          </form>
        </div>
      )}
    </div>
  );
}
