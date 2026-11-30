require("dotenv").config();

const PORT = process.env.PORT || 3003;
const MONGODB_URI =
  process.env.NODE_ENV === "test"
    ? process.env.TEST_MONGODB_URI
    : process.env.MONGODB_URI;

const SALT_ROUND = 10;
const SECRET_KEY = process.env.SECRET_KEY;

module.exports = {
  PORT,
  MONGODB_URI,
  SALT_ROUND,
  SECRET_KEY,
};
