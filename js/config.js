/*
  Atelier S app settings.

  While "firebase.apiKey" is empty, the app runs in DEMO MODE: sample data, kept on this device only,
  with buttons to try it as Admin, Coach or Parent.

  To go live, paste the web app config from Firebase (Project settings > Your apps > Web app)
  and set appUrl to your GitHub Pages address. See README.md, step by step.
*/
window.ADS_CONFIG = {
  firebase: {
    apiKey: "AIzaSyAWpEfiu9YNr4jOOsvZSFacaDCKn-4zZp8",
    authDomain: "atelier-s-db8b6.firebaseapp.com",
    projectId: "atelier-s-db8b6",
    storageBucket: "atelier-s-db8b6.firebasestorage.app",
    messagingSenderId: "366377833825",
    appId: "1:366377833825:web:8dbf00e42dc27f5819e120"
  },
  // Your GitHub Pages address, used in the invitation messages, e.g. "https://yourname.github.io/atelier-s/"
  appUrl: "https://atelier-xi.github.io/ATELIER-S/",
  // Photo and video uploads use Firebase Storage (README, step 5), which needs the Blaze plan.
  // Off until Storage is set up; coaches can still add video links. Change to true after step 5.
  uploads: false,
  // Firebase web SDK version loaded from Google's CDN
  firebaseVersion: "12.11.0"
};
