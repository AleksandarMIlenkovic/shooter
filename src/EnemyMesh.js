import { Obstacle } from "./yuka.module.js";
class EnemyMesh extends Obstacle {
  constructor(geometry) {
    super(geometry);
  }

  handleMessage() {
    // do nothing
    return true;
  }
}

export { EnemyMesh };
