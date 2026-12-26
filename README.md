# Animal Feeding Routine

A responsive weekly feeding planner with English, Arabic, Bangla, and Hindi interfaces. English is the default; each device remembers its own language. Feeding plans are shared live through Firebase Realtime Database, and only the configured admin can change them.

## Firebase setup

1. Create a Firebase project, add a Web app, and create a Realtime Database.
2. Enable **Authentication → Email/Password** and create the admin user in **Authentication → Users**.
3. In `app.js`, fill in `apiKey`, `authDomain`, `databaseURL`, `projectId`, and `appId` from the Firebase Web app settings. Set `adminEmail` to the exact email address of the admin account.
4. In Firebase Realtime Database **Rules**, publish the contents of `database.rules.json` after replacing `admin@example.com` with the same admin email. The rules allow public reads so devices can view the plan, but only that authenticated email can write.
5. Host the site over HTTPS (for example, GitHub Pages). All devices opening the site will receive database changes in real time. Use the language selector to change the language on each device.

The first admin edit creates the shared `feedingSchedule` data from the sample routines. Until Firebase is configured, the app shows sample data in read-only mode. Do not put service-account keys or other private credentials in the client; Firebase web-app configuration is public, and database rules enforce write access.

Admin sessions use Firebase's browser-local persistence. The login form may remember the admin email on the device, but never stores the password. Built-in sample food names display in the selected language while their saved values stay unchanged.

## Automatic translations for custom food names

Custom food names are translated once when an admin adds or edits them, and the English, Arabic, Bangla, and Hindi labels are cached in the shared database. Existing custom food names are translated and cached the next time an admin signs in. Built-in sample food names continue to use the app's bundled translations.

1. Enable the **Cloud Translation API** in the Google Cloud project linked to Firebase and enable billing. Translation is billed by text volume; cached labels are not translated again on each page view.
2. Create an API key in Google Cloud Console and restrict it to the Cloud Translation API. Do not add it to app code or send it in chat.
3. In Vercel, open the app project **Settings → Environment Variables** and add `GOOGLE_TRANSLATE_API_KEY` (the restricted key), `FIREBASE_API_KEY` (the public web app API key), and `FIREBASE_ADMIN_EMAIL` (the admin account email). Apply them to Production and Preview, then redeploy.

The Vercel `/api/translate-foods` function checks the Firebase ID token and admin email before contacting Google. The translation key stays server-side. If translation is not configured, new custom food names are not saved until translation succeeds.

## Local preview

Open `index.html` in a browser to preview the sample plan and language selector. Firebase modules are loaded from Google's CDN after Firebase configuration is added. For Firebase authentication and database access, serve the page from an HTTPS host or a local web server.

Consult the responsible veterinarian before changing animal-specific portions.
