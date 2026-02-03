const router = require("express").Router();
const { createMember, listMembers } = require("../controllers/members.controller");

router.post("/", createMember);
router.get("/", listMembers);

module.exports = router;
