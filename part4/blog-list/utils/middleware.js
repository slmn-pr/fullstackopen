const jwt = require("jsonwebtoken");
const User = require("../models/users");
const { SECRET_KEY } = require("./config");

function tokenExtractor(request, response, next) {
  const authorization = request.get("authorization");

  if (authorization && authorization.startsWith("Bearer ")) {
    request.token = authorization.substring(7);
  } else {
    request.token = null;
  }

  next();
}

async function userExtractor(request, response, next) {
  if (!request.token) {
    return response.status(401).json({
      error: "Token missing",
    });
  }

  let decodedToken;
  try {
    decodedToken = jwt.verify(request.token, SECRET_KEY);
  } catch (error) {
    return response.status(401).json({ error: "Invalid token" });
  }

  if (!decodedToken.id) {
    return response.status(401).json({
      error: "Token is invalid",
    });
  }

  let user;
  try {
    user = await User.findById(decodedToken.id);
  } catch (error) {
    return next(error);
  }

  if (!user) {
    return response.status(401).json({
      error: "User not found",
    });
  }

  request.user = user;

  next();
}

module.exports = { tokenExtractor, userExtractor };
