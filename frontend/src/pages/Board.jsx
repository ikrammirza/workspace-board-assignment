import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "../api";
import CreateTaskForm from "../components/CreateTaskForm";
import TaskCard from "../components/TaskCard";
import TaskDetailPanel from "../components/TaskDetailPanel";

const COLUMNS = [
  { key: "todo", title: "Todo" },
  { key: "inprogress", title: "In Progress" },
  { key: "done", title: "Done" },
];

export default function Board() {
  const [selectedTaskId, setSelectedTaskId] = useState(null);
  const [filterStatus, setFilterStatus] = useState("");
  const [filterMember, setFilterMember] = useState("");

  const membersQuery = useQuery({
    queryKey: ["members"],
    queryFn: async () => {
      const res = await api.get("/members");
      return res.data;
    },
  });

  const tasksQuery = useQuery({
    queryKey: ["tasks", { filterStatus, filterMember }],
    queryFn: async () => {
      const params = {};
      if (filterStatus) params.status = filterStatus;
      if (filterMember) params.memberId = filterMember;
      const res = await api.get("/tasks", { params });
      return res.data;
    },
  });

  const tasksByStatus = useMemo(() => {
    const tasks = tasksQuery.data ?? [];
    const map = { todo: [], inprogress: [], done: [] };
    for (const t of tasks) map[t.status]?.push(t);
    return map;
  }, [tasksQuery.data]);

  return (
    <div className="page">
      <div className="pageHeader">
        <h2>Board</h2>
        <p>3 columns: Todo, In Progress, Done. Click a task to view details and activity log.</p>
      </div>

      <section className="card">
        <div className="row between wrap gap12">
          <div className="filters">
            <div className="field">
              <label>Status Filter</label>
              <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
                <option value="">All</option>
                <option value="todo">Todo</option>
                <option value="inprogress">In Progress</option>
                <option value="done">Done</option>
              </select>
            </div>

            <div className="field">
              <label>Assigned Member</label>
              <select
                value={filterMember}
                onChange={(e) => setFilterMember(e.target.value)}
                disabled={membersQuery.isLoading || membersQuery.isError}
              >
                <option value="">All</option>
                {(membersQuery.data ?? []).map((m) => (
                  <option key={m._id} value={m._id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>

            <button className="btnGhost" onClick={() => { setFilterStatus(""); setFilterMember(""); }}>
              Clear Filters
            </button>
          </div>

          <CreateTaskForm members={membersQuery.data ?? []} />
        </div>

        {tasksQuery.isLoading && <div className="muted mt12">Loading tasks…</div>}
        {tasksQuery.isError && (
          <div className="error mt12">
            {tasksQuery.error?.response?.data?.message ||
              tasksQuery.error?.message ||
              "Error loading tasks"}
          </div>
        )}
      </section>

      <div className="board">
        {COLUMNS.map((col) => (
          <div key={col.key} className="column">
            <div className="columnHeader">
              <div className="columnTitle">{col.title}</div>
              <div className="pill">{(tasksByStatus[col.key] ?? []).length}</div>
            </div>

            <div className="columnBody">
              {(tasksByStatus[col.key] ?? []).map((task) => (
                <TaskCard
                  key={task._id}
                  task={task}
                  onClick={() => setSelectedTaskId(task._id)}
                />
              ))}

              {!tasksQuery.isLoading && (tasksByStatus[col.key] ?? []).length === 0 && (
                <div className="empty">No tasks</div>
              )}
            </div>
          </div>
        ))}
      </div>

      <TaskDetailPanel
        taskId={selectedTaskId}
        open={!!selectedTaskId}
        onClose={() => setSelectedTaskId(null)}
        members={membersQuery.data ?? []}
      />
    </div>
  );
}
