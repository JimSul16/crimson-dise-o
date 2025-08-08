import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyBKSRuKS_0XEcAoJbr0pvJIEQnw5mkc8t8",
  authDomain: "crimson-guitarras.firebaseapp.com",
  projectId: "crimson-guitarras",
  storageBucket: "crimson-guitarras.appspot.com",
  messagingSenderId: "876815216706",
  appId: "1:876815216706:web:90f292eec9edd373983ddb"
};

const app = initializeApp(firebaseConfig);

const db = getFirestore(app);
const auth = getAuth(app);
const storage = getStorage(app);

export { app, db, auth, storage };