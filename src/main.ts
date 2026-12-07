import { createApp } from "vue";
import { createPinia } from "pinia";

import "@/assets/style.scss";

import App from "./App.vue";
import router from "./router";

// font awesome settings
import { library } from "@fortawesome/fontawesome-svg-core";
import { FontAwesomeIcon } from "@fortawesome/vue-fontawesome";
import {
  faLocationCrosshairs,
  faFloppyDisk,
  faX,
  faDice,
  faAnglesRight,
  faAnglesLeft,
} from "@fortawesome/free-solid-svg-icons";
import { faFacebook, faGoogle } from "@fortawesome/free-brands-svg-icons";
library.add(
  faLocationCrosshairs,
  faFloppyDisk,
  faX,
  faFacebook,
  faGoogle,
  faDice,
  faAnglesRight,
  faAnglesLeft
);

// firebase config
import { initializeApp } from "firebase/app";
import { usersAPI } from "./apis/user.js";
import { setCsrfToken } from "./utils/apiInstance";
const firebaseConfig = {
  apiKey: import.meta.env.VITE_APIKEY,
  authDomain: import.meta.env.VITE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_APP_ID,
};
initializeApp(firebaseConfig);

const boostrap = async () => {
  try {
    const { data } = await usersAPI.getCsrftoken();
    setCsrfToken(data.csrfToken);

    const app = createApp(App).component("fa-icon", FontAwesomeIcon);

    app.use(createPinia());
    app.use(router);

    app.mount("#app");
  } catch (error) {
    console.log(error);
  }
};

boostrap();
