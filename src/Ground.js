/**
 * @author Mugen87 / https://github.com/Mugen87
 */

import { Obstacle } from "./yuka.module.js";

class Ground extends Obstacle {
  constructor(geometry) {
    super(geometry);
    this.name = "Ground";
  }

  handleMessage() {
    // do nothing
    return true;
  }
}

export { Ground };
