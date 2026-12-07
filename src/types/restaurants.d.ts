export interface RestaurantRecord extends NewRestaurant {
  id: number;
  createdAt: string;
  updatedAt: string;
  userId: number;
  name: string;
  address: string;
  phone: string;
}

export interface DrawRestaurantRequest {
  location: {
    lat: number;
    lng: number;
  };
  radius: number;
}

export interface NewRestaurant extends Pick<"name" | "address" | "phone"> {}
