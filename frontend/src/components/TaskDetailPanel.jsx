import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../api";

function statusLabel(s) {
  if (s === "todo") return "Todo";
  if (s === "inprogress") return "In Progress";
  if (s === "done") return "Done";
  return s;
}

export default function TaskDetailPanel({ taskId, open, onClose, members }) {
  const qc = useQueryClient();
  const [localStatus, setLocalStatus] = useState("todo");
  const [localAssignee, setLocalAssignee] = useState("");

  const taskQuery = useQuery({
    queryKey: ["task", taskId],
    enabled: !!taskId,
    queryFn: async () => {
      const res = await api.get(`/tasks/${taskId}`);
      return res.data; // { task, activities }
    },
  });

  const task = taskQuery.data?.task;
  const activities = taskQuery.data?.activities ?? [];

  useEffect(() => {
    if (task) {
      setLocalStatus(task.status);
      setLocalAssignee(task.assignedTo?._id || "");
    }
  }, [task]);

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }) => {
      const res = await api.patch(`/tasks/${id}/status`, { status });
      return res.data;
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ["tasks"] });
      qc.invalidateQueries({ queryKey: ["task", vars.id] });
    },
  });

  const assignMutation = useMutation({
    mutationFn: async ({ id, memberId }) => {
      const res = await api.patch(`/tasks/${id}/assign`, { memberId: memberId || null });
      return res.data;
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ["tasks"] });
      qc.invalidateQueries({ queryKey: ["task", vars.id] });
    },
  });

  const assignedName = useMemo(() => {
    if (!task?.assignedTo) return "Unassigned";
    return task.assignedTo.name;
  }, [task]);

  if (!open) return null;

  return (
    <div className="panelBackdrop" onMouseDown={onClose}>
      <div className="panel" onMouseDown={(e) => e.stopPropagation()}>
        <div className="panelHeader">
          <div>
            <div className="panelTitle">Task Details</div>
            <div className="panelSub">View task info, assigned member, and activity log.</div>
          </div>
          <button className="btnGhost" onClick={onClose}>
            Close
          </button>
        </div>

        {taskQuery.isLoading && <div className="muted">Loading task…</div>}
        {taskQuery.isError && (
          <div className="error">
            {taskQuery.error?.response?.data?.message ||
              taskQuery.error?.message ||
              "Error loading task"}
          </div>
        )}

        {task && (
          <>
            <div className="panelBody">
              <div className="section">
                <div className="kv">
                  <div className="k">Title</div>
                  <div className="v">{task.title}</div>
                </div>

                <div className="kv">
                  <div className="k">Description</div>
                  <div className="v">{task.description || <span className="muted">No description</span>}</div>
                </div>

                <div className="kv">
                  <div className="k">Current Status</div>
                  <div className="v">
                    <span className="chip">{statusLabel(task.status)}</span>
                  </div>
                </div>

                <div className="kv">
                  <div className="k">Assigned Member</div>
                  <div className="v">
                    <span className="chip">{assignedName}</span>
                    {task.assignedTo?.email ? (
                      <span className="chip subtle">{task.assignedTo.email}</span>
                    ) : null}
                  </div>
                </div>
              </div>

              <div className="section">
                <h4>Actions</h4>

                <div className="row gap12 wrap">
                  <div className="field">
                    <label>Update Status</label>
                    <select value={localStatus} onChange={(e) => setLocalStatus(e.target.value)}>
                      <option value="todo">Todo</option>
                      <option value="inprogress">In Progress</option>
                      <option value="done">Done</option>
                    </select>
                  </div>

                  <button
                    className="btn"
                    disabled={updateStatusMutation.isPending || localStatus === task.status}
                    onClick={() => updateStatusMutation.mutate({ id: task._id, status: localStatus })}
                  >
                    {updateStatusMutation.isPending ? "Updating..." : "Save Status"}
                  </button>
                </div>

                <div className="row gap12 wrap mt12">
                  <div className="field">
                    <label>Assign / Reassign</label>
                    <select value={localAssignee} onChange={(e) => setLocalAssignee(e.target.value)}>
                      <option value="">Unassigned</option>
                      {members.map((m) => (
                        <option key={m._id} value={m._id}>
                          {m.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    className="btn"
                    disabled={assignMutation.isPending || (localAssignee || "") === (task.assignedTo?._id || "")}
                    onClick={() => assignMutation.mutate({ id: task._id, memberId: localAssignee || null })}
                  >
                    {assignMutation.isPending ? "Saving..." : "Save Assignment"}
                  </button>
                </div>

                {(updateStatusMutation.isError || assignMutation.isError) && (
                  <div className="error mt12">
                    {(updateStatusMutation.error?.response?.data?.message ||
                      updateStatusMutation.error?.message ||
                      "") ||
                      (assignMutation.error?.response?.data?.message ||
                        assignMutation.error?.message ||
                        "Action failed")}
                  </div>
                )}
              </div>

              <div className="section">
                <h4>Activity Log</h4>
                {activities.length === 0 ? (
                  <div className="muted">No activity yet.</div>
                ) : (
                  <div className="activity">
                    {activities.map((a) => (
                      <div key={a._id} className="activityRow">
                        <div className="dot" />
                        <div className="activityText">
                          <div className="activityMsg">{a.message}</div>
                          <div className="activityTime">
                            {new Date(a.createdAt).toLocaleString()}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
