const { test, before, beforeEach, after, describe } = require("node:test");
const assert = require("node:assert");
const mongoose = require("mongoose");
const supertest = require("supertest");
const app = require("../app");
const Blog = require("../models/blog");

function createTestNewBlog(
  title = `New Test - ${Date.now()}`,
  author = "Salman dev",
  url = "https://example.com",
  likes = 0,
) {
  return { title, author, url, likes };
}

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

describe("Get blogs", () => {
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
});

describe("Create a new blog", () => {
  test("Successfully add a new blog, and increase blogs in database", async () => {
    const newBlog = createTestNewBlog();

    const response = await api
      .post("/api/blogs")
      .send(newBlog)
      .expect(201)
      .expect("Content-Type", /application\/json/);

    assert.ok(response.body.id);
    assert.strictEqual(response.body.title, newBlog.title);
    assert.strictEqual(response.body.author, newBlog.author);
    assert.strictEqual(response.body.url, newBlog.url);
    assert.strictEqual(response.body.likes, newBlog.likes);

    const blogsAfter = await api.get("/api/blogs");
    assert.strictEqual(blogsAfter.body.length, initialBlogs.length + 1);

    const savedBlog = await Blog.findById(response.body.id);

    assert.ok(savedBlog, "Blog should save in database");

    assert.strictEqual(savedBlog.title, newBlog.title);
    assert.strictEqual(savedBlog.author, newBlog.author);
    assert.strictEqual(savedBlog.url, newBlog.url);
    assert.strictEqual(savedBlog.likes, newBlog.likes);
  });

  test("If likes is missing, default set to 0", async () => {
    const newBlog = createTestNewBlog();
    delete newBlog.likes;

    const response = await api
      .post("/api/blogs")
      .send(newBlog)
      .expect(201)
      .expect("Content-Type", /application\/json/);

    assert.strictEqual(response.body.likes, 0);
  });

  test("Create blog without title is rejected", async () => {
    const newBlog = createTestNewBlog();
    delete newBlog.title;

    await api.post("/api/blogs").send(newBlog).expect(400);
  });

  test("Create blog without url is rejected", async () => {
    const newBlog = createTestNewBlog();
    delete newBlog.url;

    await api.post("/api/blogs").send(newBlog).expect(400);
  });
});

describe("Delete blog", () => {
  test("Delete a blog, with status 204", async () => {
    const beforeBlogs = await api
      .get("/api/blogs")
      .expect(200)
      .expect("Content-Type", /application\/json/);

    const newBlog = createTestNewBlog();
    const addedBlog = await api
      .post("/api/blogs")
      .send(newBlog)
      .expect(201)
      .expect("Content-Type", /application\/json/);

    // Delete created blog
    await api.delete(`/api/blogs/${addedBlog.body.id}`).expect(204);

    const afterBlogs = await api
      .get("/api/blogs")
      .expect(200)
      .expect("Content-Type", /application\/json/);

    const deletedBlog = await Blog.findById(addedBlog.body.id);
    assert.strictEqual(deletedBlog, null);

    assert.strictEqual(afterBlogs.body.length, beforeBlogs.body.length);
  });
});

describe("Update blog", () => {
  test("Change likes to 25", async () => {
    const newBlog = createTestNewBlog(
      "Test blog",
      "Salman dev",
      "http://example.com",
      5,
    );

    const addedBlog = await api
      .post("/api/blogs")
      .send(newBlog)
      .expect(201)
      .expect("Content-Type", /application\/json/);

    // update likes
    const updatedBlog = await api
      .put(`/api/blogs/${addedBlog.body.id}`)
      .send({ likes: 25 })
      .expect(200)
      .expect("Content-Type", /application\/json/);

    assert.strictEqual(updatedBlog.body.id, addedBlog.body.id);

    // Get from database
    const blog = await Blog.findById(addedBlog.body.id);

    assert.strictEqual(updatedBlog.body.likes, 25);
    assert.strictEqual(blog.likes, 25);
  });
});

after(async () => {
  await mongoose.connection.close();
});
