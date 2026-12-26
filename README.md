# Animal Feeding Routine

A responsive weekly feeding planner with English, Arabic, Bangla, and Hindi interfaces. English is the default; each device remembers its own language. Feeding plans are shared live through Firebase Realtime Database, and only the configured admin can change them.

## Firebase setup

1. Create a Firebase project, add a Web app, and create a Realtime Database.
2. Enable **Authentication → Email/Password** and create the admin user in **Authentication → Users**.
3. In `app.js`, fill in `apiKey`, `authDomain`, `databaseURL`, `projectId`, and `appId` from the Firebase Web app settings. Set `adminEmail` to the exact email address of the admin account.
4. In Firebase Realtime Database **Rules**, publish the contents of `database.rules.json` after replacing `admin@example.com` with the same admin email. The rules allow public reads so devices can view the plan, but only that authenticated email can write.
5. Host the site on Vercel over HTTPS so both the app and its server-side translation endpoint are available. All devices opening the site will receive database changes in real time. Use the language selector to change the language on each device.

The first admin edit creates the shared `feedingSchedule` data from the sample routines. Until Firebase is configured, the app shows sample data in read-only mode. Do not put service-account keys or other private credentials in the client; Firebase web-app configuration is public, and database rules enforce write access.

Admin sessions use Firebase's browser-local persistence. The login form may remember the admin email on the device, but never stores the password. Built-in sample food names are prefilled from the bundled language list when edited.

## Food names in multiple languages

Admins enter each custom food name in English only. When the admin saves, the app translates it into Arabic, Bangla, and Hindi and stores all four labels with the shared schedule. Existing custom names are translated when an admin edits and saves their routine. Built-in sample food names use the app's bundled translations.

Automatic translation uses Google Cloud Translation and requires a Vercel deployment; static hosting alone does not provide the server-side endpoint. Google Cloud may require billing, and charges depend on translation usage. Translated labels are cached in Firebase and are not translated again when devices view the plan.

1. Enable the **Cloud Translation API** in the Google Cloud project and configure billing. Restrict the API key to the Cloud Translation API.
2. In Vercel, open the app project **Settings → Environment Variables** and add `GOOGLE_TRANSLATE_API_KEY`, `FIREBASE_API_KEY`, and `FIREBASE_ADMIN_EMAIL`. Apply them to Production and Preview, then redeploy. Keep the translation key in Vercel only; never put it in client code or chat.

The `/api/translate-foods` function verifies the Firebase ID token and configured admin email before contacting Google. It translates only new or changed custom names, and the API key remains server-side.

## Local preview

Open `index.html` in a browser to preview the sample plan and language selector. Firebase modules are loaded from Google's CDN after Firebase configuration is added. For Firebase authentication and database access, serve the page from an HTTPS host or a local web server.

Consult the responsible veterinarian before changing animal-specific portions.
