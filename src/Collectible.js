/**
 * @author Mugen87 / https://github.com/Mugen87
 */

import { GameEntity } from "./yuka.module.js";

class Collectible extends GameEntity {
  spawn() {
    /* let randomizer = getRandomInt(2);
    if (randomizer === 0) {
      this.position.x = Math.random() * 50;
      // this.position.z = Math.random() * -20 - 46;
      this.position.z = this.posZ;
      if (this.position.x < 1 && this.position.x > -1) this.position.x += 1;
      if (this.position.z < 1 && this.position.y > -1) this.position.z += 1;
    } else {
      this.position.x = Math.random() * 50;
      this.position.z = this.posZ;
      if (this.position.x < 1 && this.position.x > -1) this.position.x += 1;
      if (this.position.z < 1 && this.position.y > -1) this.position.z += 1;
    }*/
  }

  handleMessage(telegram) {
    const message = telegram.message;

    switch (message) {
      case "hit":
        return true;

      default:
        console.warn("Collectible: Unknown message.", message);
    }

    return false;
  }
}
function getRandomInt(max) {
  return Math.floor(Math.random() * Math.floor(max));
}
export { Collectible };
