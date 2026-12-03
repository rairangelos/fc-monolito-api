import express, { Request, Response } from "express";
import { v4 as uuid } from "uuid";
import ProductAdmFacadeFactory from "../../../modules/product-adm/factory/facade.factory";

export const productRoute = express.Router();

productRoute.post("/", async (req: Request, res: Response) => {
  try {
    const input = {
      id: req.body.id || uuid(),
      name: req.body.name,
      description: req.body.description,
      purchasePrice: req.body.purchasePrice,
      salesPrice: req.body.salesPrice,
      stock: req.body.stock,
    };
    await ProductAdmFacadeFactory.create().addProduct(input);
    res.status(201).send(input);
  } catch (err) {
    res.status(400).send({ error: (err as Error).message });
  }
});
