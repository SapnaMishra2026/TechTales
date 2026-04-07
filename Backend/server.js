const { OAuth2Client } = require('google-auth-library');
const client = new OAuth2Client("670160473360-19258tvt7b4kcul7bq9pt7m7bb1kond3.apps.googleusercontent.com");
const express = require("express");
const cors = require("cors");
const path = require("path");
const connectDB = require("./config/db");
const Product = require('./models/Product');
const User = require('./models/User');
const productRoutes = require("./routes/productRoutes");
const userRoutes = require("./routes/userRoutes");
const orderRoutes = require("./routes/orderRoutes");

const app = express();

connectDB();

app.use(cors());
app.use(express.json());

app.use("/api/products", productRoutes);
app.use("/api", userRoutes);
app.use("/api/orders", orderRoutes);


app.use("/uploads", express.static(path.join(__dirname, "uploads")));


app.use(express.static(path.join(__dirname, "../public")));


app.post("/api/google-login", async (req, res) => {
    const { token } = req.body;
    try {

        const ticket = await client.verifyIdToken({
            idToken: token,
            audience: "670160473360-19258tvt7b4kcul7bq9pt7m7bb1kond3.apps.googleusercontent.com",
        });
        const payload = ticket.getPayload();

        let user = await User.findOne({ email: payload.email });

        if (!user) {
            user = new User({
                name: payload.name,
                email: payload.email,
                password: "",
                role: "user"
            });
            await user.save();
        }


        res.status(200).json({
            message: "Success",
            user: {
                _id: user._id,
                name: user.name,
                role: user.role
            }
        });
    } catch (error) {
        console.error("Google Verification Error:", error);
        res.status(401).json({ error: "Invalid Google Token" });
    }
});
app.post('/api/wishlist/toggle', async (req, res) => {
    try {
        const { userId, productId } = req.body;
        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const productIndex = user.wishlist.indexOf(productId);

        if (productIndex > -1) {

            user.wishlist.splice(productIndex, 1);
            await user.save();
            return res.json({ message: "Removed from wishlist", status: "removed" });
        } else {

            user.wishlist.push(productId);
            await user.save();
            return res.json({ message: "Added to wishlist", status: "added" });
        }
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Server Error in Wishlist" });
    }
});


app.get('/api/wishlist/:userId', async (req, res) => {
    try {
        const user = await User.findById(req.params.userId);
        if (!user) return res.status(404).json({ message: "User not found" });


        const populatedWishlist = await Product.find({
            _id: { $in: user.wishlist }
        });

        res.json(populatedWishlist);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Server Error fetching wishlist" });
    }
});



const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT} 🚀`);
});