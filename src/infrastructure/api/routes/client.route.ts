import express, { Request, Response } from "express";
import { v4 as uuid } from "uuid";
import Address from "../../../modules/@shared/domain/value-object/address";
import ClientAdmFacadeFactory from "../../../modules/client-adm/factory/client-adm.facade.factory";

export const clientRoute = express.Router();

clientRoute.post("/", async (req: Request, res: Response) => {
  try {
    const a = req.body.address || {};
    const id = req.body.id || uuid();
    await ClientAdmFacadeFactory.create().add({
      id,
      name: req.body.name,
      email: req.body.email,
      document: req.body.document,
      address: new Address(a.street, a.number, a.complement, a.city, a.state, a.zipCode),
    });
    res.status(201).send({
      id,
      name: req.body.name,
      email: req.body.email,
      document: req.body.document,
      address: {
        street: a.street,
        number: a.number,
        complement: a.complement,
        city: a.city,
        state: a.state,
        zipCode: a.zipCode,
      },
    });
  } catch (err) {
    res.status(400).send({ error: (err as Error).message });
  }
});
