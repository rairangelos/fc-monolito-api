import {
  FindInvoiceUseCaseInputDTO as FindInvoiceFacadeInputDTO,
  FindInvoiceUseCaseOutputDTO as FindInvoiceFacadeOutputDTO,
} from "../usecase/find-invoice/find-invoice.dto";
import {
  GenerateInvoiceUseCaseInputDto as GenerateInvoiceFacadeInputDto,
  GenerateInvoiceUseCaseOutputDto as GenerateInvoiceFacadeOutputDto,
} from "../usecase/generate-invoice/generate-invoice.dto";

export {
  FindInvoiceFacadeInputDTO,
  FindInvoiceFacadeOutputDTO,
  GenerateInvoiceFacadeInputDto,
  GenerateInvoiceFacadeOutputDto,
};

export default interface InvoiceFacadeInterface {
  generate(
    input: GenerateInvoiceFacadeInputDto
  ): Promise<GenerateInvoiceFacadeOutputDto>;
  find(input: FindInvoiceFacadeInputDTO): Promise<FindInvoiceFacadeOutputDTO>;
}
