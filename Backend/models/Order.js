const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({
  customerName: String, 
  products: Array,
  total: Number,
  date: { type: Date, default: Date.now },
  
  status: { type: String, default: "Processing" } 
});

module.exports = mongoose.model("Order", orderSchema);