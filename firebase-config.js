/* IrfanTalk Photo Editor ⭐Plus — yahan apni settings bharein */
window.IRFANTALK = {
  // Firebase console > Project settings > General > Your apps > SDK setup and configuration > Config
  firebase: {
    apiKey:"AIzaSyAs-r9cPPBpxjswAcAel5WvFQnlU-07XiE",
    authDomain:"irfantalk.firebaseapp.com",
    projectId:"irfantalk",
  storageBucket:"irfantalk.firebasestorage.app",  storageBucket:"irfantalk.firebasestorage.app",  appId:"1:218169866517:web:447670dc6a565e1e7b511c"};
  },
  loginUrl: "/login.html",      // IrfanTalk ka login page
  plusUrl: "/plus.html",        // ⭐Plus kharidne / dekhne ka page
  usersCollection: "users",     // Firestore collection jahan user ka data hai
  plusField: "plus",            // true = Plus member
  plusUntilField: "plusUntil"   // (optional) Timestamp — iske baad Plus khatam
};
