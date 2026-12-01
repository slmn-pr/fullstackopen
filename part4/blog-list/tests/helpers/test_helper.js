const supertest = require("supertest");
const app = require("../../app");

const Blog = require("../../models/blog");
const User = require("../../models/users");

const api = supertest(app);

const INITIAL_BLOGS = [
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

const TEST_USER = {
  name: "Salman Soleimanpout",
  username: "slmnpr",
  password: "123456789",
};

function createTestNewBlog(
  title = `New Test - ${Date.now()}`,
  author = "Salman dev",
  url = "https://example.com",
  likes = 0,
) {
  return { title, author, url, likes };
}

async function createTestUser() {
  await User.deleteMany({});

  await api.post("/api/users").send(TEST_USER).expect(201);
}

async function getLoginToken() {
  const loginResponse = await api
    .post("/api/login")
    .send({
      username: TEST_USER.username,
      password: TEST_USER.password,
    })
    .expect(200);

  return loginResponse.body.token;
}

async function resetBlogs() {
  await Blog.deleteMany({});
  await Blog.insertMany(INITIAL_BLOGS);
}

module.exports = {
  api,
  Blog,
  User,
  INITIAL_BLOGS,
  TEST_USER,
  createTestNewBlog,
  createTestUser,
  getLoginToken,
  resetBlogs,
};
