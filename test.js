// server.test.js
const request = require("supertest");
const app = require("./server");

describe("SecureVault põhifunktsioonide testid", () => {
  // 1. Kasutaja registreerumine
  it("1. POST /register - uus kasutaja saab registreeruda", async () => {
    const res = await request(app)
      .post("/register")
      .send({ email: "testuser@example.com", password: "StrongPass123!" });
    expect(res.statusCode).toBe(302); // redirect /login peale
    expect(res.headers.location).toBe("/login");
  });

  // 2. Ilma kontota ei saa logida sisse
  it("2. POST /login - sisselogimine ebaõnnestub kui kontot pole", async () => {
    const res = await request(app)
      .post("/login")
      .send({ email: "nonexistent@example.com", password: "wrongpass" });
    expect(res.statusCode).toBe(200); // server vastab, mitte redirect
    expect(res.text).toContain("User not found");
  });

  // 3. Olemasoleva kontoga saab sisse logida
  it("3. POST /login - registreeritud kasutaja saab sisse logida", async () => {
    await request(app)
      .post("/register")
      .send({ email: "loginuser@example.com", password: "LoginPass123!" });

    const res = await request(app)
      .post("/login")
      .send({ email: "loginuser@example.com", password: "LoginPass123!" });
    expect(res.statusCode).toBe(302);
    expect(res.headers.location).toBe("/dashboard");
  });

  // 4. Kasutaja saab lisada parooli + metaandmed
  it("4. POST /add - sisseloginud kasutaja saab lisada parooli", async () => {
    const agent = request.agent(app);

    // loo konto ja logi sisse
    await agent
      .post("/register")
      .send({ email: "addpass@example.com", password: "AddPass123!" });
    await agent
      .post("/login")
      .send({ email: "addpass@example.com", password: "AddPass123!" });

    // lisa parool
    const res = await agent.post("/add").send({
      service: "Gmail",
      username: "mygmail@example.com",
      password: "Secret123!"
    });

    expect(res.statusCode).toBe(302);
    expect(res.headers.location).toBe("/"); // redirect pärast salvestamist
  });

  // 5. Kasutaja ei saa ilma sisselogimata lisada parooli
  it("5. POST /add - ilma loginita peaks suunama /login lehele", async () => {
    const res = await request(app).post("/add").send({
      service: "Netflix",
      username: "testnetflix@example.com",
      password: "NoAccess123!"
    });

    expect(res.statusCode).toBe(302);
    expect(res.headers.location).toBe("/login");
  });

  // 6. Kasutaja saab logida välja
  it("6. GET /logout - väljalogimine töötab", async () => {
    const agent = request.agent(app);

    // loo konto ja logi sisse
    await agent
      .post("/register")
      .send({ email: "logout@example.com", password: "LogoutPass123!" });
    await agent
      .post("/login")
      .send({ email: "logout@example.com", password: "LogoutPass123!" });

    // logi välja
    const res = await agent.get("/logout");
    expect(res.statusCode).toBe(302);
    expect(res.headers.location).toBe("/login");
  });
});
