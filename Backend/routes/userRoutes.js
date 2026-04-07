const express = require("express");
const router = express.Router();
const User = require("../models/User");
const bcrypt = require("bcryptjs");

router.post("/register", async (req, res) => {
  const { name, email, password } = req.body;
  const hash = await bcrypt.hash(password, 10);

  const assignedRole = email === "admin@techtales.com" ? "admin" : "user";

  const user = new User({
    name,
    email,
    password: hash,
    role: assignedRole // Save their role to the database
  });

  await user.save();
  res.json({ message: "Registered Successfully" });
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });

  if (!user) return res.json({ message: "User not found" });

  const match = await bcrypt.compare(password, user.password);
  if (!match) return res.json({ message: "Wrong Password" });

  
  res.json({ 
      message: "Login Success", 
      name: user.name, 
      role: user.role,
      _id: user._id 
  });
});

module.exports = router;