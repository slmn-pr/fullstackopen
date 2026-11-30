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

  try {
    const decodedToken = jwt.verify(request.token, SECRET_KEY);

    if (!decodedToken.id) {
      return response.status(401).json({
        error: "Token is invalid",
      });
    }

    const user = await User.findById(decodedToken.id);

    if (!user) {
      return response.status(401).json({
        error: "User not found",
      });
    }

    request.user = user;

    next();
  } catch (error) {
    return response.status(401).json({
      error: "Invalid token",
    });
  }
}

module.exports = { tokenExtractor, userExtractor };
