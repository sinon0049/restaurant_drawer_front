<template>
  <div class="container">
    <div class="map-control" v-show="isMapLoaded">
      <div class="draw-container">
        <div class="radius-container">
          <div class="radius-input-container">
            <span>Radius(meter): </span>
            <input
              type="number"
              name="radius-input"
              id="radius"
              min="1"
              max="5000"
              v-model.number="radius"
              @input="zoomCircle"
            />
          </div>
          <div class="radius-slider">
            <input
              type="range"
              min="1"
              max="5000"
              v-model.number="radius"
              @input="zoomCircle"
            />
          </div>
        </div>
        <button
          @click="drawRandomRestaurant"
          id="draw"
          :disabled="isProcessing"
        >
          <fa-icon icon="dice" v-if="!isProcessing" />
          <div class="spinner" v-else></div>
        </button>
      </div>
      <fa-icon
        icon="location-crosshairs"
        id="locate"
        @click="getCurrentLocation"
      />
    </div>
    <div id="map" class="map" ref="mapEl"></div>
    <div
      class="rest-detail"
      :class="{
        isVisible: isDrawed && isDetailDisplaying,
        isHidden: isDrawed && !isDetailDisplaying,
      }"
    >
      <div class="toggle">
        <button v-show="isDetailDisplaying" @click="toggleDetail">
          <fa-icon icon="angles-right" class="toggle-icon" />
        </button>
        <button v-show="!isDetailDisplaying" @click="toggleDetail">
          <fa-icon icon="angles-left" class="toggle-icon" />
        </button>
      </div>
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
    transform: translateX(20px);
    transition: opacity 0.3s ease, transform 0.3s ease, visibility 0.3s;
    top: 50px;
    right: 16px;
    display: flex;
    align-items: center;

    &.isVisible {
      opacity: 1;
      visibility: visible;
      transform: translateX(0);
    }

    &.isHidden {
      opacity: 1;
      visibility: visible;
      transform: translateX(calc(100% - 30px));
    }

    @media (max-width: 767px) {
      width: 80%;
    }

    @media (min-width: 768px) {
      width: 30%;

      &.isHidden {
        transform: translateX(0);
      }

      .toggle {
        display: none;
      }
    }

    .toggle {
      width: 30px;
      @media (min-width: 768px) {
        display: none;
      }

      button {
        background-color: #282a35;
        border: none;

        .toggle-icon {
          width: 20px;
          height: 25px;
          border-radius: 50%;
          color: white;
        }
      }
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
    .draw-container {
      background-color: #20222a;
      display: flex;
      justify-content: center;
      align-items: center;
      padding: 5px;
      gap: 5px;
      border-radius: 10px;

      .radius-container {
        color: white;
        width: fit-content;
        padding: 8px 5px;
        border-radius: 5px;
        display: flex;
        flex-direction: column;
        gap: 10px;
        align-items: center;

        .radius-input-container {
          display: flex;
          gap: 10px;
          align-items: center;
          span {
            display: block;
          }

          #radius {
            width: 50px;
            text-align: center;
            appearance: textfield;
            -moz-appearance: textfield;

            &::-webkit-inner-spin-button,
            &::-webkit-outer-spin-button {
              -webkit-appearance: none;
              margin: 0;
            }
          }
        }
      }

      #draw {
        color: white;
        background-color: #20222a;
        width: 80px;
        height: 80px;
        font-size: 20px;
        border-radius: 50%;

        &:hover {
          cursor: pointer;
        }

        &:disabled {
          cursor: wait;
        }
      }
    }
  }
}
</style>

<script lang="ts" setup>
/* global google: readonly */
import { loadMaps } from "@/utils/mapLoader";
import { onMounted, reactive, ref } from "vue";
import { restaurantsAPI } from "@/apis/restaurant";
import { swalAlert } from "@/utils/swalAlert";
import axios from "axios";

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
const isDrawed = ref(false);
const isProcessing = ref(false);
const isMapLoaded = ref(false);
const radius = ref(500);
const mapEl = ref<HTMLDivElement | null>(null);

let map: google.maps.Map;
let marker: google.maps.Marker;
let circle: google.maps.Circle;

function getCurrentLocation() {
  navigator.geolocation.getCurrentPosition((pos) => {
    location_user.lat = pos.coords.latitude;
    location_user.lng = pos.coords.longitude;
    map.panTo(location_user);
    circle.setCenter(location_user);
    marker.setPosition(location_user);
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
      isDrawed.value = true;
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

function toggleDetail() {
  isDetailDisplaying.value = !isDetailDisplaying.value;
  return;
}

function initializeMap() {
  const container = mapEl.value;
  if (!container) {
    console.error("Map container was not mounted.");
    return;
  }

  navigator.geolocation.getCurrentPosition((pos) => {
    location_user.lat = pos.coords.latitude;
    location_user.lng = pos.coords.longitude;
    map = new google.maps.Map(container, {
      center: location_user,
      zoom: 17,
      disableDefaultUI: true,
    });

    marker = new google.maps.Marker({
      position: location_user,
      map: map,
    });

    circle = new google.maps.Circle({
      map: map,
      center: location_user,
      radius: radius.value,
      strokeWeight: 1.5,
      strokeColor: "#1ed0f4",
      fillColor: "#82e0f3",
    });
    isMapLoaded.value = true;
  });
}

onMounted(async () => {
  try {
    await loadMaps();
    initializeMap();
  } catch (error) {
    console.log(error);
  }
});
</script>
