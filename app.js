const express = require("express");
const ejs = require("ejs");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

const app = express();


app.set("view engine", "ejs");
app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));


mongoose.connect("mongodb://127.0.0.1:27017/secrets")
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.log(err));


const userSchema = new mongoose.Schema({
  email: String,
  password: String,
  secret: String
});

const User = mongoose.model("User", userSchema);


app.get("/", (req, res) => {
  res.render("home");
});

app.get("/register", (req, res) => {
  res.render("register");
});

app.get("/login", (req, res) => {
  res.render("login");
});

app.get("/secrets", (req, res) => {
  res.render("secrets");
});

app.get("/submit", (req, res) => {
  res.render("submit");
});


app.post("/register", async (req, res) => {
  try {
    const hashedPassword = await bcrypt.hash(req.body.password, 10);

    const newUser = new User({
      email: req.body.username,
      password: hashedPassword
    });

    await newUser.save();
    console.log("USER REGISTERED");

    res.redirect("/secrets");

  } catch (err) {
    console.error(err);
    res.send("Registration failed");
  }
});

app.post("/login", async (req, res) => {
  try {
    const user = await User.findOne({ email: req.body.username });

    if (!user) {
      return res.send("User not found");
    }

    const isMatch = await bcrypt.compare(
      req.body.password,
      user.password
    );

    if (isMatch) {
      res.redirect("/secrets");
    } else {
      res.send("Incorrect password");
    }

  } catch (err) {
    console.error(err);
    res.send("Login failed");
  }
});

app.listen(786, () => {
  console.log("Server Started on port 786");
});
