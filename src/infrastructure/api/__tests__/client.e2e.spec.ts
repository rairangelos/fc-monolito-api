import request from "supertest";
import { ClientModel } from "../../../modules/client-adm/repository/client.model";
import { app, sequelize, setupDb } from "../express";

const address = {
  street: "Rua 123",
  number: "99",
  complement: "Casa Verde",
  city: "Criciuma",
  state: "SC",
  zipCode: "88888-888",
};

describe("E2E test for POST /clients", () => {
  beforeEach(async () => {
    await setupDb();
  });

  afterEach(async () => {
    await sequelize.close();
  });

  it("should create a client", async () => {
    const response = await request(app).post("/clients").send({
      name: "Lucian",
      email: "lucian@xpto.com",
      document: "1234-5678",
      address,
    });

    expect(response.status).toBe(201);
    expect(response.body.id).toBeDefined();
    expect(response.body.name).toBe("Lucian");
    expect(response.body.email).toBe("lucian@xpto.com");
    expect(response.body.document).toBe("1234-5678");
    expect(response.body.address).toEqual(address);

    const saved = await ClientModel.findOne({ where: { id: response.body.id } });
    expect(saved.name).toBe("Lucian");
    expect(saved.zipcode).toBe(address.zipCode);
  });

  it("should return 400 when client data is invalid", async () => {
    const response = await request(app).post("/clients").send({ name: "Lucian" });
    expect(response.status).toBe(400);
  });
});
