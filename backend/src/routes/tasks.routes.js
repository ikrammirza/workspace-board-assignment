const router = require("express").Router();
const {
  createTask,
  updateTaskStatus,
  assignTask,
  listTasks,
  getTaskById,
} = require("../controllers/tasks.controller");

router.post("/", createTask);
router.patch("/:id/status", updateTaskStatus);
router.patch("/:id/assign", assignTask);
router.get("/", listTasks);
router.get("/:id", getTaskById);

module.exports = router;
