


const port = 6969;
const express = require("express");
const app = express();
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const multer = require("multer");
const path = require("path");
const cors = require("cors");
const { error, Console, log } = require("console");
const { type } = require("os");

app.use(express.json());
app.use(cors());

// DataBase connection with MongoDB
mongoose.connect(
  "mongodb+srv://mannasayan080:824003@cluster0.5c9ygfr.mongodb.net/e-commerce"
);

app.get("/", (req, res) => {
  res.send("express app is running");
});

//Image storage
const storage = multer.diskStorage({
  destination: "./upload/images",
  filename: (req, file, cb) => {
    return cb(
      null,
      `${file.fieldname}_${Date.now()}${path.extname(file.originalname)}`
    );
  },
});
const upload = multer({ storage: storage });
//upload endpoint for images
app.use("/images", express.static("upload/images"));
app.post("/upload", upload.single("product"), (req, res) => {
  res.json({
    success: 1,
    image_url: `http://localhost:${port}/images/${req.file.filename}`,
  });
});

//Schema for creating products

const Product = mongoose.model("product", {
  id: {
    type: Number,
    required: true,
  },
  name: {
    type: String,
    required: true,
  },
  category: {
    type: String,
    required: true,
  },
  new_price: {
    type: Number,
    required: true,
  },
  old_price: {
    type: Number,
    required: true,
  },
  date: {
    type: Date,
    default: Date.now,
  },
  available: {
    type: Boolean,
    default: true,
  },
  image: {
    type: String,
    required: true,
  },
});

app.post("/addproduct", async (req, res) => {
  let products = await Product.find({});
  let id;
  if (products.length > 0) {
    let last_product_array = products.slice(-1);
    let last_product = last_product_array[0];
    id = last_product.id + 1;
  } else {
    id = 1;
  }
  const product = new Product({
    id: id,
    name: req.body.name,
    image: req.body.image,
    category: req.body.category,
    new_price: req.body.new_price,
    old_price: req.body.old_price,
  });
  console.log(product);
  await product.save();
  console.log("saved");
  res.json({
    success: true,
    name: req.body.name,
  });
});
//API for deleting product
app.post("/removeproduct", async (req, res) => {
  await Product.findOneAndDelete({ id: req.body.id });
  console.log("Removed");
  res.json({
    success: true,
    name: req.body.name,
  });
});
//API for getting all product
app.get("/allproducts", async (req, res) => {
  let products = await Product.find({});
  console.log("all products fetched");
  res.send(products);
});
//schema creation for user
const Users = mongoose.model("users", {
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type: String,
    required: true,
  },
  cartData:{
    type:Object
  },
  date: {
    type: Date,
    default: Date.now,
  },
});

//Creating endpoint for user registration
app.post("/signup", async (req, res) => {
  let check = await Users.findOne({ email: req.body.email });
  if(check){
    return res.status(400).json({
      success: false,
      error: "User already exists with this email",
    });
  }
  let cart = {};
  for (let i = 0; i < 300; i++) {
    cart[i] = 0;
  }
  const user = new Users({
    name: req.body.username,
    email: req.body.email,
    password: req.body.password,
    cartData: cart
  });
  await user.save();
  const data = {
    user: {
      id: user.id,
    },
  }
  const token = jwt.sign(data,'secret_ecomm');
  res.json({
    success: true,
    token,
    
  });
})
//Creating endpoint for user login
app.post("/login", async (req, res) => {
  let user = await Users.findOne({ email: req.body.email });
  if (user) {
    const passCompare = user.password === req.body.password;
    if (passCompare) {
      const data = {
        user: {
          id: user.id,
        },
      };
      const token = jwt.sign(data, 'secret_ecomm');
      return res.json({
        success: true,
        token,
      });
    } else {
      return res.status(400).json({
        success: false,
        error: "Invalid password",
      });
    }
  } else {
    return res.status(400).json({
      success: false,
      error: "User not found",
    });
  }
});
//creating endpoint for newcollection data
app.get("/newcollections", async (req, res) => {
  try {
    // Get the latest 8 products by date (most recent first)
    let newcollection = await Product.find({}).sort({ date: -1 }).limit(8);
    console.log("new collection fetched");
    res.send(newcollection);
  } catch (err) {
    console.error("Error fetching new collections:", err);
    res.status(500).json({ success: false, error: "Failed to fetch new collections" });
  }
});


// Fully functional endpoint for popular products
// Supports optional query params: category, limit, sort
app.get("/popularproducts", async (req, res) => {
  try {
    // Default: show popular products in 'Women' category
    const category = req.query.category || "Women";
    const limit = parseInt(req.query.limit) || 8;
    const sortField = req.query.sortField || "date";
    const sortOrder = req.query.sortOrder === "asc" ? 1 : -1;

    // Case-insensitive category match
    const filter = category === "All"
      ? {}
      : { category: { $regex: new RegExp(`^${category}$`, "i") } };

    const popular = await Product.find(filter)
      .sort({ [sortField]: sortOrder })
      .limit(limit);

    console.log(`popular products fetched (category: ${category}, limit: ${limit}, sort: ${sortField} ${sortOrder === 1 ? 'asc' : 'desc'})`);
    res.json(popular);
  } catch (err) {
    console.error("Error fetching popular products:", err);
    res.status(500).json({ success: false, error: "Failed to fetch popular products" });
  }
});
// Endpoint for popular products (e.g., top 8 in 'Women' category)
app.get("/popularproducts", async (req, res) => {
  try {
    // You can adjust the filter and sort logic as needed
    let popular = await Product.find({ category: "Women" }).sort({ date: -1 }).limit(8);
    res.send(popular);
  } catch (err) {
    console.error("Error fetching popular products:", err);
    res.status(500).json({ success: false, error: "Failed to fetch popular products" });
  }
});
//creating middleware to fetch user
const fetchUser = async (req, res, next) => {
  const token = req.header("auth-token");
  if (!token) {
    return res.status(401).json({ error: "Please authenticate using a valid token" });
  }
  else {
    try {
      const data = jwt.verify(token, 'secret_ecomm');
      req.user = await Users.findById(data.user.id);
      next();
    } catch (error) {
      return res.status(401).json({ error: "Please authenticate using a valid token" });
    }
  }
  


}
//creating endpoint for adding product to cart


app.post("/addtocart", fetchUser, async (req, res) => {
  try {
    const { id, quantity } = req.body;
    let userData = await Users.findById(req.user.id);
    if (!userData.cartData) userData.cartData = {};
    if (userData.cartData[id]) {
      userData.cartData[id] += quantity;
    } else {
      userData.cartData[id] = quantity;
    }
    await Users.findByIdAndUpdate(req.user.id, { cartData: userData.cartData });
    res.json({ success: true });
  } catch (error) {
    console.error("Error in /addtocart:", error);
    res.status(500).json({ success: false, error: "Failed to add to cart" });
  }
});

// Endpoint to remove a product from the user's cart
app.post("/removefromcart", fetchUser, async (req, res) => {
  try {
    const { id } = req.body;
    let userData = await Users.findById(req.user.id);
    if (userData.cartData && userData.cartData[id] !== undefined) {
      if (userData.cartData[id] > 1) {
        userData.cartData[id] -= 1;
      } else {
        delete userData.cartData[id];
      }
      await Users.findByIdAndUpdate(req.user.id, { cartData: userData.cartData });
    }
    res.json({ success: true });
  } catch (error) {
    console.error("Error in /removefromcart:", error);
    res.status(500).json({ success: false, error: "Failed to remove from cart" });
  }
});
//endpoint to get user's cart data
app.get("/getcartdata", fetchUser, async (req, res) => {
  let userData = await Users.findOne({ _id: req.user.id });
  res.json(userData.cartData );
})
  



app.listen(port, (error) => {
  if (!error) {
    console.log("server running on :" + port);
  } else {
    console.log("error" + error);
  }
});
