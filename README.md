# Meriradionumerot WebApp
### FIN ship signal number & register information from Traficom

This project was generated with [Angular CLI](https://github.com/angular/angular-cli) version 15.1.4.

Small WebApp for boat captains!

## Features

- Check ships signal numbers
- Ship register information
- Signal flags information (FIN)
- ...

## Local ship radio list

The ship radio list is loaded from `src/assets/JSON/Laivaluettelo.json` and served
as a static asset. It is not updated automatically. Replace it with a fresh
Traficom download and convert it to JSON when the list needs updating.

## Traficom API proxy

The Traficom OData API is public, but its responses do not allow direct browser
requests from this app. A small Cloudflare Worker provides the required CORS
headers for the Alusrekisteri data.

1. Install Wrangler or run it with `npx wrangler@4`.
2. Log in to your Cloudflare account with `npx wrangler@4 login`.
3. From the project root, deploy the Worker:

   ```text
   npx wrangler@4 deploy --config worker/wrangler.toml
   ```

4. Copy the Worker URL shown after deployment. It will look like
   `https://boatcaptain-traficom-proxy.<your-subdomain>.workers.dev`.
5. Set that URL in `src/app/traficom-api.config.ts`.
6. If the app is hosted on another domain, add its origin to
   `ALLOWED_ORIGINS` in `worker/src/index.js`.
7. Build and deploy the Angular app to Firebase Hosting as usual.

The Worker does not need an API key. Cloudflare's Free plan currently includes
up to 100,000 Worker requests per day. The Worker only permits the
`Alusrekisteri` API routes.