const express = require("express");
const router = express.Router();
const Order = require("../models/Order");


router.post("/", async (req, res) => {
  const order = new Order(req.body);
  await order.save();
  res.json({ message: "Order Placed" });
});


router.get("/", async (req, res) => {
  const { userRole, userName } = req.query;

  let orders;
  
 
  if (userRole === "admin") {
    orders = await Order.find().sort({ date: -1 }); 
  } 
  
  else {
    orders = await Order.find({ customerName: userName }).sort({ date: -1 });
  }

  res.json(orders);
});


router.put("/:id/status", async (req, res) => {
  try {
    const { status } = req.body;
    await Order.findByIdAndUpdate(req.params.id, { status: status });
    res.json({ message: "Status Updated Successfully" });
  } catch (error) {
    res.status(500).json({ error: "Failed to update status" });
  }
});

module.exports = router;