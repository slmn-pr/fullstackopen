const { before, after } = require("node:test");
const mongoose = require("mongoose");
const { MONGODB_URI } = require("../utils/config");

before(async () => {
  await mongoose.connect(MONGODB_URI, { family: 4 });
});

after(async () => {
  await mongoose.connection.close();
});
