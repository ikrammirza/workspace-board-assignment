const Member = require("../models/Member");

exports.createMember = async (req, res) => {
  try {
    const { name, email } = req.body;
    if (!name || !email) return res.status(400).json({ message: "name and email are required" });

    const member = await Member.create({ name, email });
    res.status(201).json(member);
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: "email already exists" });
    res.status(500).json({ message: err.message });
  }
};

exports.listMembers = async (req, res) => {
  try {
    const members = await Member.find().sort({ createdAt: -1 });
    res.json(members);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
