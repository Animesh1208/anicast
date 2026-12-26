# AniCast

Hourly weather and seven-day forecasts with location search and shareable forecast cards.

[Live demo](https://aanicast.netlify.app/)

## Run locally

Open index.html in a modern browser with internet access. No build or API key is required. For deployment use HTTPS. If your browser blocks location for local files, serve this folder on localhost with an editor extension such as Live Server.

Jamshedpur, Jharkhand loads initially. Search for a city and choose a suggestion or press Enter for the first result. My location requests browser permission and sends coordinates rounded to two decimal places to Open-Meteo. City queries go to the Open-Meteo geocoder. The app keeps location in memory only.

Current conditions and forecasts refresh every 15 minutes. Times use the forecast location’s time zone. Hourly percentages indicate precipitation probability. The temperature switch also changes wind speed units. The illustrated landscape is decorative.

Weather and geocoding by https://open-meteo.com/ with place data from https://www.geonames.org/

Share opens a preview of the current weather with an optional seven-day forecast. Copy the text or use the device share menu where supported. GPS coordinates are excluded.
WhatsApp image creates a branded PNG locally (1080 × 1080, or 1080 × 1350 with the week). Choose Share image and select WhatsApp in the device share menu, or save the PNG and attach it manually. The Text tab retains the text sharing options.
