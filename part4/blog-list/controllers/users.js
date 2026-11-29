const express = require("express");
const bcrypt = require("bcrypt");

const { SALT_ROUND } = require("../utils/config");
const User = require("../models/users");

const userRouter = express.Router();

userRouter.post("/", async (request, response) => {
  const { username, password, name } = request.body;
  if (!username)
    return response.status(400).json({ error: "Username is missing" });

  if (!password)
    return response.status(400).json({ error: "Password is missing" });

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

  if (result) return response.status(201).json(result);
});

userRouter.get("/", async (request, response) => {
  const users = await User.find({});
  return response.status(200).json(users);
});

module.exports = userRouter;
