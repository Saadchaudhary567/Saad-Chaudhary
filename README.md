# Saad Chaudhary Portfolio

## Upload to GitHub
1. Create a repo (e.g. `portfolio`), upload ALL files from this folder (keep `.github/workflows/static.yml`).
2. Repo -> Settings -> Pages -> Source: GitHub Actions.

## Firebase (for admin.html)
1. console.firebase.google.com -> Add project (new one, e.g. saad-portfolio).
2. Build -> Authentication -> Sign-in method -> Email/Password -> Enable.
3. Authentication -> Users -> Add user: admin@saadportfolio.com + your password.
4. Build -> Firestore Database -> Create (production mode) -> Rules -> paste firestore.rules -> Publish.
5. Project settings -> Your apps -> Web (</>) -> copy config -> paste into firebase-config.js.
   (If you use another login email, change it in firebase-config.js AND firestore.rules.)
6. Open yoursite/admin.html, log in, edit, press "Save changes".

## Contact form messages
Messages from the website form are saved in Firebase. Open admin.html -> Messages tab to read, reply and delete them.
IMPORTANT: publish the NEW firestore.rules (it now has a "messages" part), otherwise the form cannot send.

## Designs and colours
admin.html -> "Design & Dark mode": 6 designs + "Use my own colours". Visitors never see the design picker, only you in admin.
## Old text (kept)
## Designs
admin.html -> "Design & Dark mode" tab -> pick Lime Light, Cream & Orange, Red Pro or Forest & Gold.

## Edit first
Contact tab: email, WhatsApp, phone, CV link. Home tab: your photo. Projects: replace the 3 sample projects with real work. Footer tab: social links.
