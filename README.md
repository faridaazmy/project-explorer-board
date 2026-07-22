# IML Project Visualization

This project is an interactive visualization of the Interactive Media Lab (IML) projects, developed using SvelteKit, TypeScript, and Konva.

## Requirements

Before running the project, make sure the following software is installed:

- Node.js (version 20 or newer is recommended)
- npm (included with Node.js)

You can verify your installation by running:

```sh
node -v
npm -v
```

## Clone the repository

Clone the repository using Git:

```sh
git clone <repository-url>
cd <repository-folder>
```

## Install dependencies

Install all required dependencies:

```sh
npm install
```

This command installs all packages listed in `package.json`, including:

- SvelteKit
- Konva
- PapaParse
- TypeScript
- Vite

No additional installation is required unless new dependencies are added.

## Running the application

Start the development server:

```sh
npm run dev
```

To automatically open the application in your browser:

```sh
npm run dev -- --open
```

## Building the project

Create a production build:

```sh
npm run build
```

To preview the production build locally:

```sh
npm run preview
```

## Project Structure

```
src/
├── lib/
│   ├── assets/          # Images and other static resources
│   ├── data/            # Data models and project information
│   ├── popupRelated/    # Popup logic and UI components
│   ├── timer/           # Automatic timers for idle mode and popup closing
│   ├── website/         # Main website structure and visualization
├── routes/              # SvelteKit routes
├── data/                # Imported project database
└── ...
```

## Customization Guide

### Change the layout (octagons, titles and labels)

**File**

```
src/lib/website/createCanvas.svelte
```

**Relevant functions**

- `createCanvas()`
- `createOctagonGroup()`
- `createCurvedLabel()`

These functions define the overall layout of the visualization.

Here you can modify:

- The main title and subtitle
- The initial positions of the octagon groups (idle mode)
- The positions of the groups after they separate
- The wave animation parameters
- The properties of each octagon group
- The glow effect (color, blur, opacity, etc.)
- The appearance of the curved labels (font, size, color, spacing, etc.)

---

### Edit the information button

**File**

```
src/lib/website/infoButton.svelte
```

**Relevant constants and functions**

- `DEFAULT_LINES`
- `toggleInfoPanel()`

These control the content of the information panel, its visibility, and its dimensions on the screen.

---

### Change the automatic closing timer

**Files**

```
src/lib/timer/canvasAutoIdle.ts
src/lib/timer/popupAutoClose.ts
```

**Relevant constants**

- `IDLE_BEFORE_WARNING_MS`

This constant specifies how long the application waits before displaying the idle overlay.

Additional timing constants in these files can be adjusted to change the behavior of the automatic idle mode and popup closing.

## Known Issues

The following issues are currently known and have not yet been resolved:

- **Three-finger touch in idle mode:** A bug occurs when the user performs a three-finger touch while the application is already in idle mode.

- **Multi-touch interaction:** Popups can currently be opened using two or more simultaneous touch points. The intended behavior is that popups should only respond to a single touch.

- **Static image positioning:** The project images inside the triangular shapes are currently positioned statically. In the future, a function should allow developers to individually adjust which part of each image is displayed within the triangle.

- **Idle timer and scrolling:** Scrolling inside a popup is currently not detected as user activity. As a result, the idle timer is not reset while the user is actively reading and scrolling through project information.

## Notes

- The current visualization uses a static layout.
- Project information is loaded from the provided data source.
- User interactions are logged locally using the browser's Local Storage.