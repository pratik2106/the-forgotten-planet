# The Forgotten Planet

A sci-fi exploration and survival game that runs in the browser.

The game is 3D and third-person, built with React, Vite, TypeScript and Three.js through React Three Fiber. This replaces the earlier plan for a 2D top-down Phaser 3 game. Phaser has been removed.

## How to work with me

- I am a beginner. Explain things in simple language.
- Work in small steps, and test each step before starting the next.
- Show me a plan before making changes.
- Don't commit or push unless I ask.

## Priority

Make one complete, polished, playable mission before adding extra features. Finish the crash site first.

## Story

An astronaut crash-lands on an unknown planet. The crew is missing, and the astronaut must repair an emergency beacon. The ending reveals that something else is listening.

## Areas

1. Crash Site (finish this first)
2. Bioluminescent Forest
3. Abandoned Research Station
4. Ancient Ruins

## First mission

1. Collect 5 metal scraps, 3 energy crystals and 3 communication components.
2. Repair the emergency beacon.
3. Activate the beacon.

## Current status

Checked against the code on 2 January 2027. Update this list when something changes.

### Works

- Third-person movement (WASD or arrow keys) and a follow camera that avoids obstacles
- Looking around by dragging the mouse
- Collisions with rocks, the ship and the outer walls
- One 96 x 54 meter crash site area with a crashed ship, smoke, rocks and crash marks
- Mission items: 5 metal scraps, 3 energy crystals and 3 communication components, picked up with E, with an on-screen prompt and counts
- Emergency beacon: with all the parts, E repairs it and then activates it. Before that, it lists the missing parts.
- The current objective on screen
- Day and night: a 10-minute day, sun, moon, stars, changing light, and a clock on screen
- Helmet lamp: switches itself at dusk and dawn, and F turns it on or off
- Messages from the ship's computer: an intro, the first sunset, all items found, and each beacon step

### Partly done

- **Mission ending:** activating the beacon sends a distress signal, and the objective becomes "Wait for a reply". No reply comes yet.
- **Story text:** the ship's computer mentions the missing crew and the damaged beacon. Nothing else tells the story yet.
- **Crash site look:** the explorer, ship, beacon, rocks and items are simple placeholder shapes. The explorer has no walking animation.
- **Mouse capture:** clicking the game should capture the mouse, but this has not been confirmed in Chrome or Safari.

### Missing

For the first mission:

- Signs of the missing crew
- The ending, in which something else is listening
- A start screen, a pause menu and a way to restart
- Sound and music
- Saving progress (reloading the page starts again)

For later:

- Survival: health, food, energy, sleep, shelter and danger
- The Bioluminescent Forest, Abandoned Research Station and Ancient Ruins
- Travel between areas
- A public link for other people to play

## Code guide

All game code is in `src/game/`.

| File | Purpose |
|---|---|
| `Game3D.tsx` | Puts the 3D scene and the on-screen display together |
| `map.ts` | Sizes and positions of the world, ship, rocks and items |
| `gameState.ts` | Collected items, the beacon's stage, messages, clock and lamp state |
| `Explorer.tsx` | The player, the camera and the helmet lamp |
| `useControls.ts` | Keyboard and mouse input |
| `collision.ts` | Collisions for the player and the camera |
| `World.tsx`, `Ship.tsx`, `Beacon.tsx`, `Resources.tsx` | The ground and rocks, the crashed ship, the beacon, and the items |
| `Sky.tsx`, `dayCycle.ts` | The sky and lights, and the time of day |
| `Hud.tsx` | Text on screen |
| `random.ts` | Repeatable random numbers, for scattered details |

- Sizes and positions are in meters. x increases to the east and z to the south.
- The ship's shapes must stay inside `SHIP_PARTS` in `map.ts`, and the beacon's inside `BEACON`. These make them solid.
- Keep lights in the scene and dim them to 0 instead of removing them. Adding or removing a light causes a stutter.
- Keep React below 19.4 until React Three Fiber supports it.

## Commands

- `npm run dev`: start the game at http://localhost:5173/
- `npm run lint`: check the code for common mistakes
- `npm run build`: check types and build the game

Add `?hour=22` to the address to start at night. There are no automated tests yet.
