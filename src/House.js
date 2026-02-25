import { Obstacle } from "./yuka.module.js";
class House extends Obstacle {
  constructor(geometry, position) {
    super(geometry);
    this.position = position;
  }

  handleMessage() {
    // do nothing
    return true;
  }
}

export { House };
