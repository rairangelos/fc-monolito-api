import request from "supertest";
import { ProductModel } from "../../../modules/product-adm/repository/product.model";
import { app, sequelize, setupDb } from "../express";

describe("E2E test for POST /products", () => {
  beforeEach(async () => {
    await setupDb();
  });

  afterEach(async () => {
    await sequelize.close();
  });

  it("should create a product", async () => {
    const response = await request(app).post("/products").send({
      name: "Notebook",
      description: "Notebook 16GB",
      purchasePrice: 80,
      salesPrice: 120,
      stock: 10,
    });

    expect(response.status).toBe(201);
    expect(response.body.id).toBeDefined();
    expect(response.body.name).toBe("Notebook");
    expect(response.body.description).toBe("Notebook 16GB");
    expect(response.body.purchasePrice).toBe(80);
    expect(response.body.salesPrice).toBe(120);
    expect(response.body.stock).toBe(10);

    const saved = await ProductModel.findOne({ where: { id: response.body.id } });
    expect(saved.name).toBe("Notebook");
    expect(saved.stock).toBe(10);
  });

  it("should return 400 when product data is invalid", async () => {
    const response = await request(app).post("/products").send({ name: "Notebook" });
    expect(response.status).toBe(400);
  });
});
