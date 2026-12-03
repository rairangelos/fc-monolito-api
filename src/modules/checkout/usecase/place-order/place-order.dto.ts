import ClientAdmFacadeInterface from "../../../client-adm/facade/client-adm.facade.interface";
import InvoiceFacadeInterface from "../../../invoice/facade/invoice.facade.interface";
import PaymentFacadeInterface from "../../../payment/facade/facade.interface";
import ProductAdmFacadeInterface from "../../../product-adm/facade/product-adm.facade.interface";
import StoreCatalogFacadeInterface from "../../../store-catalog/facade/store-catalog.facade.interface";
import CheckoutGateway from "../../gateway/checkout.gateway";

export interface PlaceOrderInputDto {
  clientId: string;
  products: {
    productId: string;
  }[];
}

export interface PlaceOrderOutputDto {
  id: string;
  invoiceId: string;
  status: string;
  total: number;
  products: {
    productId: string;
  }[];
}

export type PlaceOrderProps = {
  clientFacade: ClientAdmFacadeInterface;
  productFacade: ProductAdmFacadeInterface;
  catalogFacade: StoreCatalogFacadeInterface;
  invoiceFacade: InvoiceFacadeInterface;
  paymentFacade: PaymentFacadeInterface;
  repository: CheckoutGateway;
};
