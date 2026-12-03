import request from "supertest";
import { app, sequelize, setupDb } from "../express";

const address = {
  street: "Rua 123",
  number: "99",
  complement: "Casa Verde",
  city: "Criciuma",
  state: "SC",
  zipCode: "88888-888",
};

async function createClient(): Promise<string> {
  const res = await request(app).post("/clients").send({
    name: "Lucian",
    email: "lucian@xpto.com",
    document: "1234-5678",
    address,
  });
  return res.body.id;
}

async function createProduct(salesPrice: number, stock = 10): Promise<string> {
  const res = await request(app).post("/products").send({
    name: `Product ${salesPrice}`,
    description: "Description",
    purchasePrice: salesPrice / 2,
    salesPrice,
    stock,
  });
  return res.body.id;
}

describe("E2E test for POST /checkout", () => {
  beforeEach(async () => {
    await setupDb();
  });

  afterEach(async () => {
    await sequelize.close();
  });

  it("should place an approved order and generate an invoice", async () => {
    const clientId = await createClient();
    const p1 = await createProduct(100);
    const p2 = await createProduct(50);

    const response = await request(app)
      .post("/checkout")
      .send({ clientId, products: [{ productId: p1 }, { productId: p2 }] });

    expect(response.status).toBe(200);
    expect(response.body.id).toBeDefined();
    expect(response.body.invoiceId).toBeDefined();
    expect(response.body.invoiceId).not.toBeNull();
    expect(response.body.status).toBe("approved");
    expect(response.body.total).toBe(150);
    expect(response.body.products).toEqual([{ productId: p1 }, { productId: p2 }]);
  });

  it("should keep the order pending when payment is declined", async () => {
    const clientId = await createClient();
    const p1 = await createProduct(30);

    const response = await request(app)
      .post("/checkout")
      .send({ clientId, products: [{ productId: p1 }] });

    expect(response.status).toBe(200);
    expect(response.body.status).toBe("pending");
    expect(response.body.invoiceId).toBeNull();
    expect(response.body.total).toBe(30);
  });

  it("should return 400 when there are no products", async () => {
    const clientId = await createClient();
    const response = await request(app).post("/checkout").send({ clientId, products: [] });
    expect(response.status).toBe(400);
    expect(response.body.error).toBe("No products selected");
  });
});
