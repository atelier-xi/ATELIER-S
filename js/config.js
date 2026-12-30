/*
  Atelier S app settings.

  While "firebase.apiKey" is empty, the app runs in DEMO MODE: sample data, kept on this device only,
  with buttons to try it as Admin, Coach or Parent.

  To go live, paste the web app config from Firebase (Project settings > Your apps > Web app)
  and set appUrl to your GitHub Pages address. See README.md, step by step.
*/
window.ADS_CONFIG = {
  firebase: {
    apiKey: "",
    authDomain: "",
    projectId: "",
    storageBucket: "",
    messagingSenderId: "",
    appId: ""
  },
  // Your GitHub Pages address, used in the invitation messages, e.g. "https://yourname.github.io/atelier-s/"
  appUrl: "https://atelier-xi.github.io/atelier-s/",
  // Photo and video uploads use Firebase Storage (README, step 5). Set to false to switch uploads off.
  uploads: true,
  // Firebase web SDK version loaded from Google's CDN
  firebaseVersion: "12.11.0"
};
