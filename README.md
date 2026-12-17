# Rescue First

An interactive WebGL helmet and a guided underground rescue simulation. No physical camera, location tracking or emergency dispatch is connected.

Open public/index.html in a WebGL2 browser. Choose Try the demo to follow Arjun into the tunnel. Turn off the camera, wait for the B3 wall marker, hold SOS for 1.5 seconds and confirm receipt as the supervisor.

## Development

From src run npm ci and node build.cjs to regenerate public/index.html. Run node test.cjs with Microsoft Edge installed for desktop and mobile viewport tests. Commit the regenerated HTML with source changes. Vercel serves the public directory on pushes to main.
