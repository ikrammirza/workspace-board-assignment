const Task = require("../models/Task");
const Activity = require("../models/Activity");
const Member = require("../models/Member");

function statusLabel(s) {
  if (s === "todo") return "Todo";
  if (s === "inprogress") return "In Progress";
  if (s === "done") return "Done";
  return s;
}

exports.createTask = async (req, res) => {
  try {
    const { title, description = "", assignedTo = null } = req.body;
    if (!title) return res.status(400).json({ message: "title is required" });

    if (assignedTo) {
      const exists = await Member.findById(assignedTo);
      if (!exists) return res.status(400).json({ message: "assigned member not found" });
    }

    const task = await Task.create({ title, description, assignedTo });

    // Activity rule: Task created
    await Activity.create({ task: task._id, message: "Task created." });

    // Optional: if assigned on creation, you can also log assignment (not required, but ok)
    if (assignedTo) {
      const m = await Member.findById(assignedTo);
      await Activity.create({ task: task._id, message: `Task assigned to ${m.name}.` });
    }

    const populated = await Task.findById(task._id).populate("assignedTo");
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateTaskStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!["todo", "inprogress", "done"].includes(status))
      return res.status(400).json({ message: "invalid status" });

    const task = await Task.findByIdAndUpdate(id, { status }, { new: true }).populate("assignedTo");
    if (!task) return res.status(404).json({ message: "task not found" });

    // Activity rule: status updated
    await Activity.create({ task: task._id, message: `Status updated to ${statusLabel(status)}.` });

    res.json(task);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.assignTask = async (req, res) => {
  try {
    const { id } = req.params;
    const { memberId } = req.body; // can be null to unassign

    let member = null;
    if (memberId) {
      member = await Member.findById(memberId);
      if (!member) return res.status(400).json({ message: "member not found" });
    }

    const task = await Task.findByIdAndUpdate(
      id,
      { assignedTo: member ? member._id : null },
      { new: true }
    ).populate("assignedTo");

    if (!task) return res.status(404).json({ message: "task not found" });

    // Activity rule: assigned/reassigned
    const msg = member ? `Task assigned to ${member.name}.` : `Task unassigned.`;
    await Activity.create({ task: task._id, message: msg });

    res.json(task);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.listTasks = async (req, res) => {
  try {
    const { status, memberId } = req.query;

    const filter = {};
    if (status) filter.status = status;
    if (memberId) filter.assignedTo = memberId;

    const tasks = await Task.find(filter)
      .populate("assignedTo")
      .sort({ updatedAt: -1 });

    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getTaskById = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id).populate("assignedTo");
    if (!task) return res.status(404).json({ message: "task not found" });

    const activities = await Activity.find({ task: task._id }).sort({ createdAt: 1 });

    res.json({ task, activities });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
