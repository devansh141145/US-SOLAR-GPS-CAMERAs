# US SOLAR GPS CAMERA

## GitHub Pages par publish
1. ZIP extract karein.
2. GitHub repository kholen.
3. Purani files ko replace karke ye 7 files upload karein: `index.html`, `style.css`, `app.js`, `manifest.webmanifest`, `sw.js`, `icon-192.png`, `icon-512.png`, and `logo.webp`.
4. Commit changes karein.
5. GitHub Settings > Pages me Branch `main` aur folder `/ (root)` select karke Save karein.
6. Android Chrome me GitHub Pages URL kholen; camera/location permissions Allow karein; Chrome menu > Install app.

## Features
- Front/back camera toggle; requests high-resolution stream (3840x2160 ideal), device/browser may choose a lower supported resolution.
- Saves at actual camera stream dimensions; JPEG quality 96%.
- GPS coordinates, accuracy, reverse-geocoded address, timestamp, altitude when provided, compass direction when supported.
- GPS panel and your supplied US SOLAR logo burned into saved photo.

## Important limitations
- Browser camera cannot guarantee the phone's full native camera resolution or hardware processing.
- Web browsers generally do not expose magnetic field strength; this version does not invent it.
- Mini map is a visual marker panel; use `Open this location in Maps` for the actual map.
- Address lookup needs internet. GPS permission and HTTPS are required.


## Photo stamp layout update
The saved photo now uses the reference-style lower panel: compass, facing direction, city, address, India flag, coordinates, timestamp, capture note, azimuth/bearing, altitude and GPS accuracy. The small map panel is a stylized location marker, not a live Google Maps tile. Browser apps cannot reliably read magnetic-field strength; that value is not fabricated. Open the actual coordinate in Google Maps using the link below the preview.
