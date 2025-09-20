const express = require("express");
const mongoose = require("mongoose");
const session = require("express-session");
const MongoStore = require("connect-mongo");
const cookieParser = require("cookie-parser");
const authRoutes = require("./routes/auth");

const app = express();

// Middleware
app.use(express.json());
app.use(cookieParser());

// MongoDB connection
mongoose.connect("mongodb://localhost:27017/sessionAuth", {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

// Session middleware 
app.use(
  session({
    secret: "mysecret", // change in production
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({ mongoUrl: "mongodb://localhost:27017/sessionAuth" }),
    cookie: { 
        httpOnly: true,
        secure: false, // đặt true nếu dùng HTTPS
        maxAge: 1000 * 60 * 60 }, // 1 hour
  })
);

// Routes
app.use("/auth", authRoutes);

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});
