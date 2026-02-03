export default function TaskCard({ task, onClick }) {
  const assigned = task.assignedTo?.name || "Unassigned";

  return (
    <button className="taskCard" onClick={onClick} title="Open details">
      <div className="taskTitle">{task.title}</div>
      {task.description ? <div className="taskDesc">{task.description}</div> : null}
      <div className="taskMeta">
        <span className="chip">{assigned}</span>
        <span className="chip subtle">{task.status}</span>
      </div>
    </button>
  );
}
