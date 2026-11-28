const { test, after } = require("node:test");
const assert = require("node:assert")
const mongoose = require("mongoose");
const supertest = require("supertest");
const app = require("../app");

const api = supertest(app);

test("Fetch blog list", async () => {
  const response = await api
    .get("/api/blogs")
    .expect(200)
    .expect("Content-Type", /application\/json/);

  assert(Array.isArray(response.body));
});

after(async () => {
  await mongoose.connection.close();
});
