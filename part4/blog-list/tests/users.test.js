const { test, beforeEach, describe } = require("node:test");
const assert = require("node:assert/strict");

require("./setup");

const { api, User } = require("./helpers/test_helper");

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
