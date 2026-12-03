import PlaceOrderUseCase from "./place-order.usecase";

const client = {
  id: "c1",
  name: "Client",
  email: "client@x.com",
  document: "123",
  address: { street: "R", number: "1", complement: "C", city: "X", state: "SC", zipCode: "88000-000" },
};

const catalog: any = {
  p1: { id: "p1", name: "Product 1", description: "d1", salesPrice: 40 },
  p2: { id: "p2", name: "Product 2", description: "d2", salesPrice: 60 },
};

const makeProps = (paymentStatus: string, stock = 10) => ({
  clientFacade: { add: jest.fn(), find: jest.fn().mockResolvedValue(client) },
  productFacade: {
    addProduct: jest.fn(),
    checkStock: jest.fn(async ({ productId }) => ({ productId, stock })),
  },
  catalogFacade: {
    findAll: jest.fn(),
    find: jest.fn(async ({ id }) => catalog[id]),
  },
  invoiceFacade: {
    find: jest.fn(),
    generate: jest.fn().mockResolvedValue({ id: "invoice-1" }),
  },
  paymentFacade: {
    process: jest.fn(async ({ orderId, amount }) => ({ orderId, amount, status: paymentStatus })),
  },
  repository: { addOrder: jest.fn() },
});

const input = { clientId: "c1", products: [{ productId: "p1" }, { productId: "p2" }] };

describe("PlaceOrderUseCase unit test", () => {
  it("should place an approved order", async () => {
    const props = makeProps("approved");
    const output = await new PlaceOrderUseCase(props as any).execute(input);

    expect(output.status).toBe("approved");
    expect(output.invoiceId).toBe("invoice-1");
    expect(output.total).toBe(100);
    expect(output.products).toEqual(input.products);
    expect(props.paymentFacade.process).toHaveBeenCalledWith({
      orderId: output.id,
      amount: 100,
    });
    expect(props.invoiceFacade.generate).toHaveBeenCalledWith(
      expect.objectContaining({
        name: "Client",
        zipCode: "88000-000",
        items: [
          { id: "p1", name: "Product 1", price: 40 },
          { id: "p2", name: "Product 2", price: 60 },
        ],
      })
    );
    expect(props.repository.addOrder).toHaveBeenCalledTimes(1);
  });

  it("should keep the order pending when payment is declined", async () => {
    const props = makeProps("declined");
    const output = await new PlaceOrderUseCase(props as any).execute(input);

    expect(output.status).toBe("pending");
    expect(output.invoiceId).toBeNull();
    expect(props.invoiceFacade.generate).not.toHaveBeenCalled();
    expect(props.repository.addOrder).toHaveBeenCalledTimes(1);
  });

  it("should throw when client is not found", async () => {
    const props = makeProps("approved");
    props.clientFacade.find.mockResolvedValue(null);
    await expect(new PlaceOrderUseCase(props as any).execute(input)).rejects.toThrow(
      "Client not found"
    );
  });

  it("should throw when no products are selected", async () => {
    const props = makeProps("approved");
    await expect(
      new PlaceOrderUseCase(props as any).execute({ clientId: "c1", products: [] })
    ).rejects.toThrow("No products selected");
  });

  it("should throw when a product is out of stock", async () => {
    const props = makeProps("approved", 0);
    await expect(new PlaceOrderUseCase(props as any).execute(input)).rejects.toThrow(
      "Product p1 is not available in stock"
    );
    expect(props.paymentFacade.process).not.toHaveBeenCalled();
  });
});
