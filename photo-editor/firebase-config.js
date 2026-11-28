/* IrfanTalk Photo Editor ⭐Plus — yahan apni settings bharein */
window.IRFANTALK = {
  // Firebase console > Project settings > General > Your apps > SDK setup and configuration > Config
  firebase: {
    apiKey: "",
    authDomain: "",
    projectId: "",
    storageBucket: "",
    messagingSenderId: "",
    appId: ""
  },
  loginUrl: "/login.html",      // IrfanTalk ka login page
  plusUrl: "/plus.html",        // ⭐Plus kharidne / dekhne ka page
  usersCollection: "users",     // Firestore collection jahan user ka data hai
  plusField: "plus",            // true = Plus member
  plusUntilField: "plusUntil"   // (optional) Timestamp — iske baad Plus khatam
};
