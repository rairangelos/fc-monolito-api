import express, { Request, Response } from "express";
import InvoiceFacadeFactory from "../../../modules/invoice/factory/invoice.facade.factory";

export const invoiceRoute = express.Router();

invoiceRoute.get("/:id", async (req: Request, res: Response) => {
  try {
    const output = await InvoiceFacadeFactory.create().find({ id: req.params.id });
    res.status(200).send(output);
  } catch (err) {
    res.status(404).send({ error: (err as Error).message });
  }
});
