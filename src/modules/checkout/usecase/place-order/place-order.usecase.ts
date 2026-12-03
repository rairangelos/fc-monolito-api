import Address from "../../../@shared/domain/value-object/address";
import Id from "../../../@shared/domain/value-object/id.value-object";
import UseCaseInterface from "../../../@shared/usecase/use-case.interface";
import Client from "../../domain/client.entity";
import Order from "../../domain/order.entity";
import Product from "../../domain/product.entity";
import { PlaceOrderInputDto, PlaceOrderOutputDto, PlaceOrderProps } from "./place-order.dto";

export default class PlaceOrderUseCase implements UseCaseInterface {
  constructor(private _props: PlaceOrderProps) {}

  async execute(input: PlaceOrderInputDto): Promise<PlaceOrderOutputDto> {
    const { clientFacade, paymentFacade, invoiceFacade } = this._props;

    const client = await clientFacade.find({ id: input.clientId });
    if (!client) {
      throw new Error("Client not found");
    }

    await this.validateProducts(input);

    const products = await Promise.all(
      input.products.map((p) => this.getProduct(p.productId))
    );

    const a = client.address;
    const orderClient = new Client({
      id: new Id(client.id),
      name: client.name,
      email: client.email,
      document: client.document,
      address: new Address(a.street, a.number, a.complement, a.city, a.state, a.zipCode),
    });
    const order = new Order({ client: orderClient, products });

    const payment = await paymentFacade.process({
      orderId: order.id.id,
      amount: order.total,
    });

    const approved = payment.status === "approved";
    const invoice = approved
      ? await invoiceFacade.generate({
          name: client.name,
          document: client.document,
          ...this.toAddress(a),
          items: products.map((p) => ({ id: p.id.id, name: p.name, price: p.salesPrice })),
        })
      : null;

    if (approved) {
      order.approved();
    }
    await this._props.repository.addOrder(order);

    return {
      id: order.id.id,
      invoiceId: invoice ? invoice.id : null,
      status: order.status,
      total: order.total,
      products: order.products.map((p) => ({ productId: p.id.id })),
    };
  }

  private toAddress(a: Address) {
    const { street, number, complement, city, state, zipCode } = a;
    return { street, number, complement, city, state, zipCode };
  }

  private async validateProducts(input: PlaceOrderInputDto): Promise<void> {
    if (!input.products || input.products.length === 0) {
      throw new Error("No products selected");
    }
    for (const p of input.products) {
      const product = await this._props.productFacade.checkStock({
        productId: p.productId,
      });
      if (product.stock <= 0) {
        throw new Error(`Product ${product.productId} is not available in stock`);
      }
    }
  }

  private async getProduct(productId: string): Promise<Product> {
    const product = await this._props.catalogFacade.find({ id: productId });
    if (!product) {
      throw new Error("Product not found");
    }
    return new Product({
      id: new Id(product.id),
      name: product.name,
      description: product.description,
      salesPrice: product.salesPrice,
    });
  }
}
