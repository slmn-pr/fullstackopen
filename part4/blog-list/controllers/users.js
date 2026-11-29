const express = require("express");
const bcrypt = require("bcrypt");

const { SALT_ROUND } = require("../utils/config");
const User = require("../models/users");

const userRouter = express.Router();

// Create a new user
userRouter.post("/", async (request, response) => {
  const { username, password, name } = request.body;
  if (!username)
    return response.status(400).json({ error: "Username is missing" });

  if (!password)
    return response.status(400).json({ error: "Password is missing" });

  if (username.length < 3)
    return response
      .status(400)
      .json({ error: "Username must be at least 3 characters long" });

  if (password.length < 3)
    return response
      .status(400)
      .json({ error: "Password must be at least 3 characters long" });

  const isUsernameExist = await User.findOne({ username });
  if (isUsernameExist)
    return response.status(409).json({ error: "Username already exists" });

  const hashPassword = await bcrypt.hash(password, SALT_ROUND);
  const newUser = new User({
    username,
    name,
    passwordHash: hashPassword,
  });

  const result = await newUser.save();

  return response.status(201).json(result);
});

// Get all users
userRouter.get("/", async (request, response) => {
  const users = await User.find({}).populate("blogs");
  return response.status(200).json(users);
});

module.exports = userRouter;
