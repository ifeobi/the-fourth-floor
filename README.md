# The Fourth Floor · 四階

The building only has three floors. At 2:17 a.m., the lift opens on a fourth.

A lightweight first-person psychological horror puzzle game for modern WebGL 2 browsers. One level, five puzzles, three endings. Themes include grief and the death of a child. Reduced scares and volume controls are available in Settings.

## Play
Download index.html and open it in Chrome or Edge. All game assets are embedded. No account or installation is needed. Progress is saved in this browser.

Walk with WASD or arrow keys. Drag to look. Press E to interact, J for the journal and hints, F for the lamp, P for messages and Escape to pause. G walks to the current objective. Touch controls include a left joystick, swipe to look and an action button.

## Build
Use Node 22 and run npm ci, npm test and npm run build. The checked-in index.html is the standalone build. Docker serves that file with Nginx on container port 8080.

The game uses Three.js under the MIT licence included in Three-LICENSE.txt. Story and puzzle spoilers appear in the source.
