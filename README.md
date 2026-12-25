# Animal Feeding Routine

A responsive weekly feeding planner for keeping animal-specific food lists and daily quantity limits in one place. The app is a standalone `index.html` page with no build step or external dependencies.

## Use

Open `index.html` in a browser. Choose a weekday to see its feeding plans, then use **প্রাণী যোগ করুন** to create a plan. Each plan can have a daily limit in grams and any number of food items, measured in grams or pieces. Use the edit and delete controls on a plan to maintain it.

The page starts with sample routines for all seven days, including Saturday's Lemur example. Changes are saved in the browser's local storage and remain on that browser and device.

## Publish

To host it with GitHub Pages, open the repository's **Settings → Pages**, select the `main` branch and `/ (root)` as the publishing source, and save. GitHub Pages will publish the static site without a build step.

## Data and access

This starter version does not have user accounts, a shared database, or server-side backups. Local storage is specific to one browser/device, so it does not synchronize changes between multiple admins. Add authentication and a shared database before using it as a multi-user or production feeding record. Check animal-specific portions with a qualified veterinarian.
