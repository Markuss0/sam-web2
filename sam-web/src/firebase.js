// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "",
  authDomain: "sam-web-40b58.firebaseapp.com",
  projectId: "sam-web-40b58",
  storageBucket: "sam-web-40b58.appspot.com",
  messagingSenderId: "937208578499",
  appId: "1:937208578499:web:7b7f52fd42cd039df1bd76",
  measurementId: "G-HT4GRV1K4Z"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

export const auth = getAuth(app);
export default app;