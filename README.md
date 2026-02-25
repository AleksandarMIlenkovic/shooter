# Yuka Shooter

A first-person shooter game built with [Yuka](https://github.com/MonetDB/Yuka) AI library and [Three.js](https://threejs.org/).

## How to Run

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the development server:**
   ```bash
   npm start
   ```
   This will start an HTTP server at http://localhost:8080

3. **Open in browser:**
   Navigate to http://localhost:8080

## Controls

### Desktop
- **Mouse**: Aim
- **Left Mouse Button**: Shoot
- **Right Mouse Button**: Zoom
- **1, 2, 3**: Switch weapons
- **ESC**: Pause/Menu

### Mobile
- **Touch left side**: Aim
- **Touch right side buttons**: Switch weapons
- **Right side buttons**: Zoom and shoot

## Project Structure

```
yuka-shooter/
├── index.html          # Main game file
├── index.js            # Polyfill for requestIdleCallback
├── package.json        # NPM dependencies
├── src/                # Game source code
│   ├── Player.js       # Player entity
│   ├── Enemy.js        # Enemy AI
│   ├── World.js        # Game world
│   └── ...
└── assets/             # Game assets
    ├── audio/          # Sound effects and music
    ├── model/          # 3D models (GLB files)
    └── skybox/         # Skybox textures
```

## Technologies Used

- **Yuka**: AI game entity system with goal-oriented behavior
- **Three.js**: 3D rendering engine
- **GLTFLoader**: Loading 3D models

## License

MIT
