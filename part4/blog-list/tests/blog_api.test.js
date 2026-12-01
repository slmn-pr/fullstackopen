const { test, before, beforeEach, after, describe } = require("node:test");
const assert = require("node:assert");
const mongoose = require("mongoose");
const supertest = require("supertest");
const app = require("../app");
const Blog = require("../models/blog");
const User = require("../models/users");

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

function createTestNewBlog(
  title = `New Test - ${Date.now()}`,
  author = "Salman dev",
  url = "https://example.com",
  likes = 0,
) {
  return { title, author, url, likes };
}

async function getLoginToken() {
  const loginResponse = await api
    .post("/api/login")
    .send({
      username: "slmnpr",
      password: "123456789",
    })
    .expect(200);

  return loginResponse.body.token;
}

async function createTestUser() {
  await User.deleteMany({});

  await api
    .post("/api/users")
    .send({
      name: "Salman Soleimanpout",
      username: "slmnpr",
      password: "123456789",
    })
    .expect(201);
}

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
  beforeEach(async () => {
    await createTestUser();
  });

  test("Creating a blog fails without token", async () => {
    const newBlog = createTestNewBlog();

    await api.post("/api/blogs").send(newBlog).expect(401);
  });

  test("Successfully add a new blog, and increase blogs in database", async () => {
    const token = await getLoginToken();

    const newBlog = createTestNewBlog();
    const response = await api
      .post("/api/blogs")
      .set("Authorization", `Bearer ${token}`)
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

  test("When successful create a blog, creator id is same with token user id", async () => {
    const token = await getLoginToken();
    const user = await User.findOne({ username: "slmnpr" });

    const newBlog = createTestNewBlog();

    const response = await api
      .post("/api/blogs")
      .set("Authorization", `Bearer ${token}`)
      .send(newBlog)
      .expect(201)
      .expect("Content-Type", /application\/json/);

    assert.ok(response.body.id);
    assert.ok(response.body.user);

    assert.strictEqual(response.body.user, user.id);
  });

  test("If likes is missing, default set to 0", async () => {
    const newBlog = createTestNewBlog();
    delete newBlog.likes;

    const token = await getLoginToken();

    const response = await api
      .post("/api/blogs")
      .set("Authorization", `Bearer ${token}`)
      .send(newBlog)
      .expect(201)
      .expect("Content-Type", /application\/json/);

    assert.strictEqual(response.body.likes, 0);
  });

  test("Create blog without title is rejected", async () => {
    const newBlog = createTestNewBlog();
    delete newBlog.title;

    const token = await getLoginToken();

    await api
      .post("/api/blogs")
      .set("Authorization", `Bearer ${token}`)
      .send(newBlog)
      .expect(400);
  });

  test("Create blog without url is rejected", async () => {
    const newBlog = createTestNewBlog();
    delete newBlog.url;

    const token = await getLoginToken();

    await api
      .post("/api/blogs")
      .set("Authorization", `Bearer ${token}`)
      .send(newBlog)
      .expect(400);
  });
});

describe("Delete blog", () => {
  beforeEach(async () => {
    await createTestUser();
  });

  test("Delete a blog, with status 204", async () => {
    const beforeBlogs = await api
      .get("/api/blogs")
      .expect(200)
      .expect("Content-Type", /application\/json/);

    const token = await getLoginToken();

    const newBlog = createTestNewBlog();
    const addedBlog = await api
      .post("/api/blogs")
      .set("Authorization", `Bearer ${token}`)
      .send(newBlog)
      .expect(201)
      .expect("Content-Type", /application\/json/);

    // Delete created blog
    await api
      .delete(`/api/blogs/${addedBlog.body.id}`)
      .set("Authorization", `Bearer ${token}`)
      .expect(204);

    const afterBlogs = await api
      .get("/api/blogs")
      .expect(200)
      .expect("Content-Type", /application\/json/);

    const deletedBlog = await Blog.findById(addedBlog.body.id);
    assert.strictEqual(deletedBlog, null);

    assert.strictEqual(afterBlogs.body.length, beforeBlogs.body.length);
  });

  test("Other User can't delete other user blogs", async () => {
    // Create a normal blog
    const token = await getLoginToken();
    const newBlog = createTestNewBlog();
    const response = await api
      .post("/api/blogs")
      .set("Authorization", `Bearer ${token}`)
      .send(newBlog)
      .expect(201)
      .expect("Content-Type", /application\/json/);

    assert.ok(response.body.id);

    // Create another user
    const newUser = {
      name: "Test User",
      username: "test_delete_user",
      password: "123456789",
    };
    await api.post("/api/users").send(newUser).expect(201);

    const person1Token = await api
      .post("/api/login")
      .send({
        username: newUser.username,
        password: newUser.password,
      })
      .expect(200);

    // Try to delete created blog with person1 token
    await api
      .delete(`/api/blogs/${response.body.id}`)
      .set("Authorization", `Bearer ${person1Token.body.token}`)
      .expect(403);

    const blogAfterAttempt = await Blog.findById(response.body.id);
    assert.ok(blogAfterAttempt);
  });

  test("Delete a blog fails without token", async () => {
    const token = await getLoginToken();
    const newBlog = createTestNewBlog();

    const newBlogResponse = await api
      .post("/api/blogs")
      .set("Authorization", `Bearer ${token}`)
      .send(newBlog)
      .expect(201);

    // Try to delete
    await api.delete(`/api/blogs/${newBlogResponse.body.id}`).expect(401);

    const blogAfterAttempt = await Blog.findById(newBlogResponse.body.id);
    assert.ok(blogAfterAttempt);
  });

  test("Delete blog fails with invalid token", async () => {
    await api
      .delete("/api/blogs/someId")
      .set("Authorization", "Bearer invalid-token")
      .expect(401);
  });
});

describe("Update blog", () => {
  beforeEach(async () => {
    await createTestUser();
  });

  test("Change likes to 25", async () => {
    const newBlog = createTestNewBlog(
      "Test blog",
      "Salman dev",
      "http://example.com",
      5,
    );

    const token = await getLoginToken();
    const addedBlog = await api
      .post("/api/blogs")
      .set("Authorization", `Bearer ${token}`)
      .send(newBlog)
      .expect(201)
      .expect("Content-Type", /application\/json/);

    // update likes
    const updatedBlog = await api
      .put(`/api/blogs/${addedBlog.body.id}`)
      .set("Authorization", `Bearer ${token}`)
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

describe("Create a new User", () => {
  beforeEach(async () => {
    await User.deleteMany({});
  });

  test("When username is missing, return 400", async () => {
    const newUser = {
      name: "Test User",
      password: "123456789",
    };

    const result = await api.post("/api/users").send(newUser).expect(400);

    assert.strictEqual(result.body.error, "Username is missing");

    const users = await User.find({});
    assert.strictEqual(users.length, 0);
  });

  test("When password is missing, return 400", async () => {
    const newUser = {
      name: "Test User",
      username: "username@123",
    };

    const result = await api.post("/api/users").send(newUser).expect(400);

    assert.strictEqual(result.body.error, "Password is missing");

    const users = await User.find({});
    assert.strictEqual(users.length, 0);
  });

  test("When username is shorter than 3 characters, give related error", async () => {
    const newUser = {
      name: "Test User",
      username: "us",
      password: "123456789",
    };

    const result = await api.post("/api/users").send(newUser).expect(400);

    assert.strictEqual(
      result.body.error,
      "Username must be at least 3 characters long",
    );

    const user = await User.findOne({
      username: newUser.username,
      name: newUser.name,
    });

    assert.strictEqual(user, null);
  });

  test("When password is shorter than 3 characters, give related error", async () => {
    const newUser = {
      name: "Test User",
      username: "test_username",
      password: "12",
    };

    const result = await api.post("/api/users").send(newUser).expect(400);

    assert.strictEqual(
      result.body.error,
      "Password must be at least 3 characters long",
    );

    const user = await User.findOne({
      username: newUser.username,
      name: newUser.name,
    });

    assert.strictEqual(user, null);
  });

  test("When try to create a user with duplicate username, give already exist response", async () => {
    const newUser = {
      name: "Test User",
      username: "test_username",
      password: "12345678",
    };

    const result = await api
      .post("/api/users")
      .send(newUser)
      .expect(201)
      .expect("Content-Type", /application\/json/);

    assert.strictEqual(result.body.name, newUser.name);
    assert.strictEqual(result.body.username, newUser.username);
    assert.ok(!("passwordHash" in result.body));

    const duplicateInsert = await api
      .post("/api/users")
      .send(newUser)
      .expect(409)
      .expect("Content-Type", /application\/json/);

    assert.strictEqual(duplicateInsert.body.error, "Username already exists");

    const users = await User.find({ username: newUser.username });
    assert.strictEqual(users.length, 1);
  });
});

describe("Login", () => {
  beforeEach(async () => {
    await User.deleteMany({});

    const userResponse = await api
      .post("/api/users")
      .send({
        name: "Salman Soleimanpout",
        username: "slmnpr",
        password: "123456789",
      })
      .expect(201);

    const savedUser = await User.findOne({ username: "slmnpr" });
  });

  test("Login successful and get jwt token", async () => {
    const result = await api
      .post("/api/login")
      .send({
        username: "slmnpr",
        password: "123456789",
      })
      .expect(200);

    assert.ok(result.body.token);
    assert.ok(result.body.username);
    assert.ok(result.body.name);

    assert.strictEqual(result.body.username, "slmnpr");
    assert.strictEqual(result.body.name, "Salman Soleimanpout");
  });

  test("Login fails with empty password", async () => {
    await api
      .post("/api/login")
      .send({
        username: "slmnpr",
        password: "",
      })
      .expect(400);
  });

  test("Login fails with empty username", async () => {
    await api
      .post("/api/login")
      .send({
        username: "",
        password: "wrong-password",
      })
      .expect(400);
  });

  test("Login fails with wrong password", async () => {
    await api
      .post("/api/login")
      .send({
        username: "slmnpr",
        password: "wrong-password",
      })
      .expect(401);
  });

  test("Login fails with wrong username", async () => {
    await api
      .post("/api/login")
      .send({
        username: "wrong-user",
        password: "123456789",
      })
      .expect(401);
  });
});

after(async () => {
  await mongoose.connection.close();
});
