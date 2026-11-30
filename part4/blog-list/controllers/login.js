const express = require("express");
const bcrypt = require("bcrypt");
const User = require("../models/users");
const jwt = require("jsonwebtoken");
const { SECRET_KEY } = require("../utils/config");

const loginRouter = express.Router();

loginRouter.post("/", async (request, response) => {
  const { username, password } = request.body;

  if (!username)
    return response.status(400).json({ error: "Username is missing" });

  if (!password)
    return response.status(400).json({ error: "Password is missing" });

  const user = await User.findOne({ username });
  if (!user)
    return response
      .status(401)
      .json({ error: "Username or password is wrong!" });

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch)
    return response
      .status(401)
      .json({ error: "Username or password is wrong!" });

  const tokenPayload = {
    username: user.username,
    id: user._id.toString(),
  };

  const token = jwt.sign(tokenPayload, SECRET_KEY);
  response
    .status(200)
    .json({ token, username: user.username, name: user.name });
});

module.exports = loginRouter;
