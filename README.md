# IrfanTalk Photo Editor ⭐Plus — jodne ke steps

## Zip mein kya hai
- `photo-editor/index.html` — poora editor (20 tools, layers, adjustments, filters) + ⭐Plus check
- `photo-editor/firebase-config.js` — aapka Firebase config aur IrfanTalk ke page links yahan bharein
- `photo-editor/logo.png` — do mausam wala ped logo (1024px)
- `firestore.rules` — Plus field ko users se surakshit rakhne ke rules
- `plus-button.html` — ⭐Plus page par lagane wala button

## Steps
1. **Folder copy karein:** `photo-editor` folder ko IrfanTalk ke hosting folder mein daalein
   (Firebase Hosting ho to `public/photo-editor/`). Editor IrfanTalk ke **same domain** par hona chahiye,
   tabhi IrfanTalk ka login yahan bhi chalega.
2. **Config bharein:** `firebase-config.js` mein wahi Firebase config daalein jo IrfanTalk use karta hai,
   aur `loginUrl` / `plusUrl` ko apne login aur Plus page ke path par set karein.
3. **Plus kaise pehchana jayega:** Firestore mein `users/{uid}` document mein `plus: true` hona chahiye.
   Chahein to `plusUntil` (Timestamp) bhi rakhein — us tareekh ke baad Plus band ho jayega.
   Aapke project mein field ka naam alag ho to `firebase-config.js` mein `plusField` badal dein.
4. **Rules:** `firestore.rules` ka `users` wala hissa apne maujooda rules mein **jodein** —
   poori file se replace na karein, warna baaki collections ke rules hat jayenge.
   Phir `firebase deploy --only firestore:rules` (ya console > Firestore > Rules > Publish).
5. **Button:** `plus-button.html` ka code IrfanTalk ke ⭐Plus page par chipka dein.
6. **Deploy:** `firebase deploy --only hosting`

## Android app (WebView) mein
- `settings.setJavaScriptEnabled(true)` aur `settings.setDomStorageEnabled(true)` zaroori hain.
- Photo choose karne ke liye `WebChromeClient.onShowFileChooser` implement karein.
- Export "blob:" download karta hai — WebView mein iske liye `DownloadListener` + JavaScript bridge chahiye;
  warna export button Chrome/browser mein sabse achha chalta hai.

## Dhyan rahe
- Ye Plus check browser mein hota hai. Tez technical user HTML file copy karke check hata sakta hai.
  Pakki suraksha ke liye editor ko server-side check (jaise Cloud Function se signed link) ke peeche rakhna padega.
- App ka naam "Photoshop" mat rakhein — ye Adobe ka trademark hai.
