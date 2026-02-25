/**
 * @author Mugen87 / https://github.com/Mugen87
 */

import { MovingEntity, MathUtils, Ray, Vector3 } from "./yuka.module.js";
import world from "./World.js";

const intersectionPoint = new Vector3();
const normal = new Vector3();
const ray = new Ray();

class Bullet extends MovingEntity {
  constructor(owner = null, ray = new Ray()) {
    super();

    this.owner = owner;
    this.ray = ray;
    this.currentTime = 0;
    this.maxSpeed = 400; // 400 m/s

    this.position.copy(ray.origin);
    this.velocity.copy(ray.direction).multiplyScalar(this.maxSpeed);

    const s = Math.random() * 3; // scale the shot line a bit

    this.scale.set(s, s, s);

    this.maxLifetime = 0.2;
    this.lifetime = 0.1;
  }

  update(delta) {
    this.lifetime += delta;
    let obstaclePosition = 0;
    let enemyPosition = 0;
    let isGround = false;
    if (this.lifetime > this.maxLifetime) {
      world.remove(this);
    } else {
      ray.copy(this.ray);
      ray.origin.copy(this.position);

      super.update(delta);
      const obstacle = world.intersectRay(ray, intersectionPoint, normal);
      const enemy = world.intersectEnemy(ray, intersectionPoint, normal);

      if (obstacle !== null) {
        if (obstacle.name === "Ground") isGround = true;
        obstaclePosition = obstacle.position.z;
        // calculate distance from origin to intersection point
        const distanceToIntersction = ray.origin.squaredDistanceTo(
          intersectionPoint
        );
        const validDistance = ray.origin.squaredDistanceTo(this.position);

        // if (distanceToIntersction <= validDistance) {
        // hit!

        // inform game entity about hit

        this.owner.sendMessage(obstacle, "hit");

        // add visual feedback

        //world.addBulletHole(intersectionPoint, normal, audio);

        // remove bullet from world

        world.remove(this);
        // }
      }

      if (enemy !== null) {
        enemyPosition = enemy.position.z;
        console.log("enemy: ", enemyPosition);
        console.log(",obstacle: " + obstaclePosition);
        // calculate distance from origin to intersection point
        const distanceToIntersction = ray.origin.squaredDistanceTo(
          intersectionPoint
        );
        const validDistance = ray.origin.squaredDistanceTo(this.position);

        // inform game entity about hit
        if (isGround) this.owner.sendMessage(enemy, "hit");
        else {
          if (enemyPosition > obstaclePosition)
            this.owner.sendMessage(enemy, "hit");
        }
        //TODO: add visual feedback

        // remove bullet from world

        //world.remove(this);
      }
    }
  }
}

export { Bullet };
