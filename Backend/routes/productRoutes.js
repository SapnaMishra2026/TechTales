const express = require("express");
const router = express.Router();

const Product = require("../models/Product");
const upload = require("../middleware/upload");


// GET all products
router.get("/", async (req, res) => {
  try {

    const products = await Product.find();

    res.json(products);

  } catch (error) {

    res.status(500).json({ message: error.message });

  }
});


// ADD product with image upload
router.post("/", upload.single("image"), async (req, res) => {

  try {

    const product = new Product({

      name: req.body.name,
      price: req.body.price,
      description: req.body.description,
      category: req.body.category,
      image: req.file ? req.file.filename : null

    });

    await product.save();

    res.json(product);

  } catch (error) {

    res.status(500).json({ message: error.message });

  }

});


// DELETE product
router.delete("/:id", async (req, res) => {

  try {

    await Product.findByIdAndDelete(req.params.id);

    res.json({ message: "Product Deleted" });

  } catch (error) {

    res.status(500).json({ message: error.message });

  }

});


module.exports = router;