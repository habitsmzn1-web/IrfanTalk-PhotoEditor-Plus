# IrfanTalk Photo Editor — FREE version

Is version mein ⭐Plus ka koi check nahi hai. Editor sabke liye khulta hai,
Firebase ya login ki zaroorat nahi, aur internet ke bina bhi chalta hai.

## Zip mein kya hai
- `photo-editor/index.html` — editor ka page (HTML)
- `photo-editor/editor.js` — editor ka saara JavaScript (tools, layers, filters)
- `photo-editor/style.css` — design / styling
- `photo-editor/logo.png` — ped wala logo
- `open-button.html` — IrfanTalk mein editor kholne ka button
- `firestore-users-free.rules` — sirf tab chahiye jab aapne pichhli (Plus wali) rules lagayi thi

## Jodne ke steps
> `index.html`, `editor.js`, `style.css` aur `logo.png` chaaron ek hi folder mein rehne chahiye.

1. Purana `photo-editor` folder (Plus wala) hata kar ye naya `photo-editor` folder hosting mein daalein
   (Firebase Hosting ho to `public/photo-editor/`).
2. `open-button.html` ka code IrfanTalk mein jahan button chahiye wahan chipkayein.
3. `firebase deploy --only hosting`

## Database (Firestore)
- **Free version ko database mein kuch nahi chahiye.**
- Agar aapne pichhli zip ki `firestore.rules` lagayi thi, to `users` wala hissa
  `firestore-users-free.rules` se badal dein. Isse Plus wali rok hat jayegi aur users apna data
  pehle ki tarah badal payenge.
- Agar aapne apni poori purani rules file badal di thi, to Firebase console > Firestore > Rules mein
  purana version wapas laiye (console pichhle versions dikhata hai).
- `plus`, `plusUntil`, `freePlus` jaise fields agar Firestore mein ban gaye hain to rehne dein, koi nuksaan nahi.

## Baad mein Plus wapas lana ho
Pichhli zip `IrfanTalk-PhotoEditor-Plus.zip` ka `photo-editor` folder dobara lagaa dein.
