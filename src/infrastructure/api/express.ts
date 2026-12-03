import express, { Express } from "express";
import { Sequelize } from "sequelize-typescript";
import { ClientModel } from "../../modules/client-adm/repository/client.model";
import OrderModel from "../../modules/checkout/repository/order.model";
import { InvoiceItemModel, InvoiceModel } from "../../modules/invoice/repository/invoice.model";
import TransactionModel from "../../modules/payment/repository/transaction.model";
import { ProductModel as ProductAdmModel } from "../../modules/product-adm/repository/product.model";
import StoreCatalogProductModel from "../../modules/store-catalog/repository/product.model";
import { checkoutRoute } from "./routes/checkout.route";
import { clientRoute } from "./routes/client.route";
import { invoiceRoute } from "./routes/invoice.route";
import { productRoute } from "./routes/product.route";

export const app: Express = express();
app.use(express.json());
app.use("/products", productRoute);
app.use("/clients", clientRoute);
app.use("/checkout", checkoutRoute);
app.use("/invoice", invoiceRoute);

export let sequelize: Sequelize;

// product-adm and store-catalog share the "products" table. The product-adm
// model is synced first, so the table is created with all its columns
// (including salesPrice, which the store catalog reads).
export async function setupDb(storage = ":memory:"): Promise<Sequelize> {
  sequelize = new Sequelize({
    dialect: "sqlite",
    storage,
    logging: false,
  });
  sequelize.addModels([
    ProductAdmModel,
    StoreCatalogProductModel,
    ClientModel,
    TransactionModel,
    InvoiceModel,
    InvoiceItemModel,
    OrderModel,
  ]);
  await ProductAdmModel.sync();
  await sequelize.sync();
  return sequelize;
}
