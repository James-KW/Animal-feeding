# Animal Feeding Routine

A responsive weekly feeding planner with English, Arabic, Bangla, and Hindi interfaces. English is the default; each device remembers its own language. Feeding plans are shared live through Firebase Realtime Database, and only the configured admin can change them.

## Firebase setup

1. Create a Firebase project, add a Web app, and create a Realtime Database.
2. Enable **Authentication → Email/Password** and create the admin user in **Authentication → Users**.
3. In `app.js`, fill in `apiKey`, `authDomain`, `databaseURL`, `projectId`, and `appId` from the Firebase Web app settings. Set `adminEmail` to the exact email address of the admin account.
4. In Firebase Realtime Database **Rules**, publish the contents of `database.rules.json`. The checked-in rules allow public reads, but only `jamesmr283@gmail.com` can write. If the admin email changes, update it in both `app.js` and `database.rules.json`.
5. Host the site over HTTPS (for example, GitHub Pages). All devices opening the site will receive database changes in real time. Use the language selector to change the language on each device.

The first admin edit creates the shared `feedingSchedule` data from the sample routines. Until Firebase is configured, the app shows sample data in read-only mode. Do not put service-account keys or other private credentials in the client; Firebase web-app configuration is public, and database rules enforce write access.

Admin sessions use Firebase's browser-local persistence. The login form may remember the admin email on the device, but never stores the password. Built-in sample food names are prefilled from the bundled language list when edited.

Custom food rows support a category (fruit, vegetables, dry fruits, or other), a numeric quantity, and the gram, piece, or number unit. Category and unit labels follow the selected app language.

## Food names in multiple languages

To keep food-name localization free and dependable, admins enter each food name in English, Arabic, Bangla, and Hindi once. The four labels are saved with the shared schedule, and every device displays the label matching its selected language. The app does not call a translation API or require translation API keys or billing.

Built-in sample food names are prefilled with the app's bundled translations. Existing custom items without translations can be completed by opening the animal's edit form and filling the missing language fields.

## Local preview

Open `index.html` in a browser to preview the sample plan and language selector. Firebase modules are loaded from Google's CDN after Firebase configuration is added. For Firebase authentication and database access, serve the page from an HTTPS host or a local web server.

Consult the responsible veterinarian before changing animal-specific portions.
