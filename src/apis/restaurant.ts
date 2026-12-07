import { apiInstance } from "@/utils/apiInstance";
import type {
  DrawRestaurantRequest,
  NewRestaurant,
} from "../types/restaurants";

export const restaurantsAPI = {
  createRecord: function (payLoad: NewRestaurant) {
    return apiInstance.post("/restaurants", payLoad);
  },
  getRecord: function () {
    return apiInstance.get("/restaurants");
  },
  deleteRecord: function (restaurantId: number) {
    return apiInstance.delete(`/restaurants/${restaurantId}`);
  },
  drawRandomRestaurant: function (request: DrawRestaurantRequest) {
    return apiInstance.post("/restaurants/draw", request);
  },
};
