const { test, before, beforeEach, after } = require("node:test");
const assert = require("node:assert");
const mongoose = require("mongoose");
const supertest = require("supertest");
const app = require("../app");
const Blog = require("../models/blog");

const { MONGODB_URI } = require("../utils/config");

const api = supertest(app);

const initialBlogs = [
  {
    title: "Blog 1",
    author: "Author 1",
    url: "https://blog1.com",
    likes: 5,
  },
  {
    title: "Blog 2",
    author: "Author 2",
    url: "https://blog2.com",
    likes: 10,
  },
  {
    title: "Blog 3",
    author: "Author 3",
    url: "https://blog3.com",
    likes: 15,
  },
];

before(async () => {
  await mongoose.connect(MONGODB_URI, { family: 4 });
});

beforeEach(async () => {
  await Blog.deleteMany({});
  await Blog.insertMany(initialBlogs);
});

test("Fetch blog list", async () => {
  const response = await api
    .get("/api/blogs")
    .expect(200)
    .expect("Content-Type", /application\/json/);

  assert(Array.isArray(response.body));
  assert.strictEqual(response.body.length, initialBlogs.length);
});

test("Blogs have an id instead of _id identifier", async () => {
  const response = await api.get("/api/blogs");

  assert.ok(response.body[0].id);
  assert.strictEqual(response.body[0]._id, undefined);
});

after(async () => {
  await mongoose.connection.close();
});
