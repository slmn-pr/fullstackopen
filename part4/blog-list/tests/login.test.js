const { test, beforeEach, describe } = require("node:test");
const assert = require("node:assert/strict");

require("./setup");

const { api, createTestUser, TEST_USER } = require("./helpers/test_helper");

describe("Login", () => {
  beforeEach(async () => {
    await createTestUser();
  });

  test("Login successful and get jwt token", async () => {
    const result = await api
      .post("/api/login")
      .send({
        username: TEST_USER.username,
        password: TEST_USER.password,
      })
      .expect(200);

    assert.ok(result.body.token);
    assert.ok(result.body.username);
    assert.ok(result.body.name);

    assert.strictEqual(result.body.username, TEST_USER.username);
    assert.strictEqual(result.body.name, TEST_USER.name);
  });

  test("Login fails with empty password", async () => {
    await api
      .post("/api/login")
      .send({
        username: TEST_USER.username,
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
        username: TEST_USER.username,
        password: "wrong_password",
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
