<template>
  <div class="container">
    <div class="map-control">
      <div class="radius-container">
        <span>Radius(meter)</span>
        <input
          type="number"
          name="radius"
          id="radius"
          min="0"
          v-model="radius"
          @input="zoomCircle"
        />
      </div>
      <button @click="drawRandomRestaurant" id="draw" :disabled="isProcessing">
        <fa-icon icon="dice" v-if="!isProcessing" />
        <div class="spinner" v-else></div>
      </button>
      <fa-icon
        icon="location-crosshairs"
        id="locate"
        @click="getCurrentLocation"
      />
    </div>
    <div id="map" class="map"></div>
    <div
      class="rest-detail"
      :class="{ isVisible: isDetailDisplaying === true }"
    >
      <div class="content-container">
        <img :src="restaurant.photo" alt="" />
        <div class="detail-container">
          <span>Name:&nbsp;&nbsp;{{ restaurant.name }}</span>
          <span>Address:&nbsp;&nbsp;{{ restaurant.addr }}</span>
          <span>Rating:&nbsp;&nbsp;{{ restaurant.rating }}</span>
          <span>Phone:&nbsp;&nbsp;{{ restaurant.phone }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
@keyframes rotation {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.container {
  height: calc(100% - 3rem);
  position: relative;
  overflow: hidden;

  .map {
    height: 100%;
    width: 100%;
  }

  .rest-detail {
    border-radius: 8px;
    position: absolute;
    background-color: #282a35;
    opacity: 0;
    visibility: hidden;
    box-sizing: border-box;
    transition: opacity 0.3s ease, transform 0.3s ease, visibility 0.3s;

    @media (max-width: 767px) {
      transform: translateY(20px);
      left: 10%;
      bottom: 10%;
      width: 80%;
    }

    @media (min-width: 768px) {
      top: 16px;
      right: 16px;
      width: 30%;
      transform: translateX(20px);
    }

    .content-container {
      width: 100%;
      box-sizing: border-box;
      padding: 16px;
      gap: 16px;
      display: flex;
      flex-direction: column;

      img {
        display: block;
        width: 100%;
        aspect-ratio: 16 / 9;
        object-fit: cover;
        border-radius: 8px;
      }

      .detail-container {
        display: flex;
        flex-direction: column;
        width: 100%;
        color: white;
        gap: 10px;
      }
    }
  }

  .map-control {
    position: absolute;
    z-index: 10;
    right: 16px;
    bottom: 16px;
    display: flex;
    gap: 12px;
    align-items: center;

    #draw {
      color: white;
      background-color: #20222a;
      width: 100px;
      height: 50px;
      font-size: 20px;
      border-radius: 5px;

      &:hover {
        cursor: pointer;
      }

      &:disabled {
        cursor: wait;
      }
    }

    .spinner {
      width: 20px;
      height: 20px;
      margin: auto;
      border: 5px white solid;
      border-radius: 50%;
      border-top: 5px solid #82e0f3;
      animation: rotation 1s linear infinite;
    }

    #locate {
      width: 30px;
      height: 30px;
      color: white;
      background-color: #20222a;
      border-radius: 50%;
      box-shadow: 2px 2px 3px #696969;

      &:hover {
        cursor: pointer;
      }
    }

    .radius-container {
      color: white;
      width: fit-content;
      padding: 0 5px;
      border-radius: 5px;
      height: 50px;
      background-color: #20222a;

      span {
        display: block;
      }
    }
  }

  .isVisible {
    opacity: 1;
    visibility: visible;

    @media (max-width: 767px) {
      transform: translateY(0);
    }

    @media (min-width: 768px) {
      transform: translateX(0);
    }
  }
}
</style>

<script lang="ts" setup>
/* global google: readonly */
import { Loader } from "@googlemaps/js-api-loader";
import { onMounted, reactive, ref } from "vue";
import { restaurantsAPI } from "@/apis/restaurant";
import { swalAlert } from "@/utils/swalAlert";
import axios from "axios";

//Map initializer
const loader = new Loader({
  apiKey: import.meta.env.VITE_APIKEY,
  version: "weekly",
  libraries: ["places"],
});
const restaurant = reactive({
  lat: 0,
  lng: 0,
  name: "",
  addr: "",
  rating: -1,
  photo: "",
  phone: "",
});
const location_user = reactive({
  lat: 0,
  lng: 0,
});
const isDetailDisplaying = ref(false);
const isProcessing = ref(false);
const radius = ref(500);
loader.load();

let map: google.maps.Map;
let marker: google.maps.Marker;
let circle: google.maps.Circle;
//let placesService: google.maps.places.PlacesService;

function getCurrentLocation() {
  const mapEl = document.getElementById("map") as HTMLDivElement;
  navigator.geolocation.getCurrentPosition((pos) => {
    location_user.lat = pos.coords.latitude;
    location_user.lng = pos.coords.longitude;

    //init map
    if (mapEl) {
      if (!map) {
        map = new google.maps.Map(mapEl, {
          center: location_user,
          zoom: 17,
          disableDefaultUI: true,
        });
        //init marker
        marker = new google.maps.Marker({
          position: location_user,
          map: map,
        });
        //init circle
        circle = new google.maps.Circle({
          map: map,
          center: location_user,
          radius: radius.value,
          strokeWeight: 1.5,
          strokeColor: "#1ed0f4",
          fillColor: "#82e0f3",
        });
      } else {
        //smoothly move map if user click locate button
        map.panTo(location_user);
        circle.setCenter(location_user);
        marker.setPosition(location_user);
      }
    }
  });
}

async function drawRandomRestaurant() {
  try {
    isProcessing.value = true;
    const request = {
      location: location_user,
      radius: radius.value,
    };

    const { data } = await restaurantsAPI.drawRandomRestaurant(request);
    if (data.status === "success") {
      if (data.restaurant === null) {
        swalAlert.errorMsg("No restaurant found.");
        return;
      }
      Object.assign(restaurant, data.restaurant);
      marker.setPosition(restaurant);
      map.panTo(restaurant);
      isDetailDisplaying.value = true;
    }
  } catch (error) {
    console.log(error);
    if (axios.isAxiosError(error) && error.response?.status === 429) {
      swalAlert.errorMsg("Please try later.");
      return;
    }
  } finally {
    isProcessing.value = false;
  }
}

function zoomCircle() {
  return circle.setRadius(radius.value);
}

onMounted(() => getCurrentLocation());
</script>
