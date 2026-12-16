# The Fourth Floor · 四階

The building only has three floors. At 2:17 a.m., the lift opens on a fourth.

A lightweight first-person psychological horror puzzle game for modern WebGL 2 browsers. One level, five puzzles, three endings. Themes include grief and the death of a child. Reduced scares and volume controls are available in Settings.

## Play
Download index.html and open it in Chrome or Edge. All game assets are embedded. No account or installation is needed. Progress is saved in this browser.

Walk with WASD or the arrows. Drag to turn and click nearby objects directly. For hands-free camera rotation while walking, press M or choose Mouse look, aim the centre dot and click. M or Escape releases the cursor. E or Space still interacts. J opens the journal, F toggles the lamp, P opens messages and G walks to the objective. Escape pauses.

On phones, hold the left stick to move while swiping the scene with your other thumb. Tap nearby objects or the labelled action button. Walk to guides you to the next objective.

## Build
Use Node 22 and run npm ci, npm test and npm run build. The checked-in index.html is the standalone build. Docker serves that file with Nginx on container port 8080.

The game uses Three.js under the MIT licence included in Three-LICENSE.txt. Story and puzzle spoilers appear in the source.
