import { Loader } from "@googlemaps/js-api-loader";

const loader = new Loader({
  apiKey: import.meta.env.VITE_APIKEY,
  version: "weekly",
});

export const loadMaps = () => loader.load();
