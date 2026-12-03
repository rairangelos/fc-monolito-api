import {
  PlaceOrderInputDto as PlaceOrderFacadeInputDto,
  PlaceOrderOutputDto as PlaceOrderFacadeOutputDto,
} from "../usecase/place-order/place-order.dto";

export { PlaceOrderFacadeInputDto, PlaceOrderFacadeOutputDto };

export default interface CheckoutFacadeInterface {
  placeOrder(input: PlaceOrderFacadeInputDto): Promise<PlaceOrderFacadeOutputDto>;
}
