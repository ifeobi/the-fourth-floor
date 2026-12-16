export const match=(arr,order)=>arr.join('')===order
export const valid={
 prints:(a,seen)=>match(a,'0123')&&new Set(seen).size>=2,
 table:(a,up)=>match(a,'0123')&&up,
 clock:(minute,read,fitted)=>minute===11&&read===7&&fitted,
 clips:a=>match(a,'0123'),
 route:a=>a==='3123'
}
export const goals=['Find the lift · 302','401  /  Examine the prints','402  /  Restore the table','403  /  Find the first reserve minute','Office  /  Reconstruct the footage','404  /  Follow the pencil line','Lift  /  Find the star','Answer the call']
export const hints=[
 ['Walk straight to the lift.','Use E or tap when the prompt appears.','Choose 3 on the panel.'],
 ['Dad dated everything.','Turn the prints over. Check the plates and the reflection.','Sort 2000, 2002, 2004, 2006. Inspect two details and slide the catch.'],
 ['Whose hands held each cup?','Match the notch to the camera. Look at all four stills.','Wave at window, stripes at shoji, crane at notch, rabbit upright on red.'],
 ['Was 02:17 the beginning or the end?','Subtract the length of reserve power from the restoration time.','Read all three records. Fit the hand, set 02:11 and confirm.'],
 ['The office is beside the lift. Find what changes hands.','Follow paper, amber lamp, then battery lamp.','Landing, desk, corridor, home video. Take 6285 to 404.'],
 ['Enter the seals from the journal at 404.','The pencil bridge is unfinished.','Join the map, turn it over, inspect both recordings and take the tickets.'],
 ['Go back to the lift.','Trace every numbered stop, even the repeated one.','On the toy, press 3, 1, 2, 3.'],
 ['There are three ways out.','A question is two taps. An answer takes one more.','Tap three times, talk, open the doors and offer the umbrella.']
]
export const photos=['A fourth shadow beside the pram.','Four plates. Three candles.','Fingers behind my collar. Mum stitched a white X on my cuff.','A little girl reflected in the window, holding a red umbrella.']
export const dates=['2000.04.08','2002.07.16','2004.11.03','2006.08.11']
export const cups=['Wave ≋','Stripes Ⅲ','Crane ◇','Rabbit ᕱ']
export const film=['Dad rests the wave cup on the windowsill.','Mum — Ren, move my striped one back beside the sliding door.','The boy lifts the crane cup towards the camera. The notch lines up with his thumb.','A little sleeve reaches across the red cushion. A rabbit appears in the spill.']
export const log=['Signed summary · M. Nakamura — Blackout began 02:17. No call answered.','12 AUG 2006 · MAINS RESTORED 02:17 · reserve ended.','Reserve phone · continuous recording · 06:00 · no gaps. One cell per minute. ▣ ▣ ▣ ▣ ▣ ▣  →  02:17. Two taps. Yui whispers, “You were there.”']
export const feeds=['A girl boards. The red umbrella catches. A paper crane drops outside the lift.','A boy picks up the fallen crane. White X on his cuff. He presses HOLD. The amber lamp lights.','HOLD is lit. He runs into 302. The tubes die and the battery lamp starts flashing.','Battery lamp flashing. Same cuff. He lifts the rattling receiver and presses SILENCE.']
export const thread=['Ren, did you get there?','Just parked. Sorry. Last train was a mess.','Dad’s blue box is still in his study. Under the window.','Can you send me the flat number again?','302. We lived there eleven years.','I remember the tap dripping. I can’t picture the rooms.','Take your time. Text me when you’re out.']
export const records=[
 '302 · Dad’s study. Collect his blue steel box under the window before 07:00.',
 'I pressed 3. The lift changed. The directory only has three floors.',
 'A fourth child-sized shadow. I have the 402 key and half a map. ★ → 3 → 1 → … “I’ll wait.”',
 'Yui Nakamura, my little sister. Two taps ask, three answer. Reserve cassette and minute hand recovered.',
 'Blackout 02:11. Power returned at 02:17. Yui died. Dad altered the report. The ceramic fuse fits the office recorder.',
 'I was the boy in the footage. Landing → desk → corridor → home video. Seals for 404 · 6285.',
 'The game was mine. I promised to collect her. The toy route is ★ → 3 → 1 → 2 → 3 → roof. I have the tickets and her umbrella.',
 'Two small taps. Three larger ones. A reply, silence or an exchange.'
]
