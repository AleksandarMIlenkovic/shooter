/**
 * @author Mugen87 / https://github.com/Mugen87
 */

import { Goal, CompositeGoal, Matrix4, Vector3 } from "./yuka.module.js";

const RUN = "RUN";
const ATTACK = "ATTACK";
const TOSS_GRANADE = "TOSS_GRANADE";
const DIE = "DIE";
const HIT = "HIT";
const RELOAD = "RELOAD";
const PLACEHOLDER = "-";

const inverseMatrix = new Matrix4();
const localPosition = new Vector3();

class AttackGoal extends Goal {
  constructor(owner) {
    super(owner);
  }
  activate() {
    const owner = this.owner;
  }

  execute() {
    const owner = this.owner;

    owner.currentTime += owner.deltaTime;

    if (owner.currentTime >= owner.runDuration || owner._alreadyAnimatedDeath) {
      this.status = Goal.STATUS.COMPLETED;
      owner.currentTime = 0;
      owner.currentTarget = null;
    }

    const attack = owner.animations.get(ATTACK);
    attack.reset().play();
  }

  terminate() {
    const owner = this.owner;
    const run = owner.animations.get(ATTACK);
    run.fadeOut(owner.attackDuration);
  }
}

class DieGoal extends CompositeGoal {
  constructor(owner) {
    super(owner);
    owner.currentTime = 0;
  }

  activate() {
    const owner = this.owner;

    // owner.ui.currentSubgoal.textContent = PICK_UP;

    const die = owner.animations.get(DIE);
    die.stop();
    //owner.lookAt(owner.initialLookAt);
    owner._alreadyAnimatedDeath = true;
    die.reset().play();
  }

  execute() {
    const owner = this.owner;
    owner.currentTime += owner.deltaTime;

    if (owner.currentTime >= owner.dieDuration) {
      this.status = Goal.STATUS.COMPLETED;
    }
  }
  terminate() {
    const owner = this.owner;
    owner.currentTime = 0;
    for (let i = 0; i < owner.world.enemies.length; i++) {
      if (owner.name === owner.world.enemies[i].name) {
        owner.world.removeEnemy(owner);
      }
    }
  }
}

class HitGoal extends CompositeGoal {
  constructor(owner) {
    super(owner);
    owner.currentTime = 0;
  }

  activate() {
    const owner = this.owner;

    // owner.ui.currentSubgoal.textContent = PICK_UP;

    const hit = owner.animations.get(HIT);
    hit.stop();
    hit.play();
  }

  execute() {
    const owner = this.owner;
    owner.currentTime += owner.deltaTime;
    if (owner.currentTime >= owner.hitDuration) {
      this.status = Goal.STATUS.COMPLETED;
      owner._hit = false;
    }
  }
  terminate() {
    const owner = this.owner;
    const squaredDistance = owner.position.squaredDistanceTo(
      owner.currentTarget.position
    );
  }
}

class RunGoal extends CompositeGoal {
  constructor(owner) {
    super(owner);
  }

  activate() {
    const owner = this.owner;

    this.addSubgoal(new SeekToCollectibleGoal(owner));
    this.addSubgoal(new GotoAttackPosition(owner));
  }

  execute() {
    const owner = this.owner;
    if (!owner._alreadyAnimatedDeath) {
      this.activateIfInactive();
      this.status = this.executeSubgoals();
    } else {
      this.status = Goal.STATUS.COMPLETED;
    }
  }
  terminate() {
    const owner = this.owner;
    const run = owner.animations.get(RUN);
    run.stop();
    this.clearSubgoals();
  }
}

class GotoAttackPosition extends Goal {
  constructor(owner) {
    super(owner);

    this.collectibleRemoveTimeout = 3; //enemy.shootSpeed the time in seconds after a collectible is removed
  }

  activate() {
    const owner = this.owner;

    // owner.ui.currentSubgoal.textContent = PICK_UP;

    const gather = owner.animations.get(ATTACK);
    owner.lookAt(owner.target.position);
    gather.reset().fadeIn(owner.crossFadeDuration);
  }

  execute() {
    const owner = this.owner;
    owner.currentTime += owner.deltaTime;

    if (owner._alreadyAnimatedDeath) {
      this.status = Goal.STATUS.COMPLETED;
    }
    if (owner.currentTime > this.collectibleRemoveTimeout) {
      owner.currentTime = 0;
      owner.shoot();
      if (owner.hitPaused || !owner.hit()) {
        const hitAnim = owner.animations.get(HIT);
        hitAnim.stop();
        const animation = owner.animations.get(ATTACK);
        animation.reset().play();
        owner.hitPaused = false;
      }
    }
  }

  terminate() {
    const owner = this.owner;
    owner.currentTime = 0;
    owner.fatigueLevel++;
    const gather = owner.animations.get(ATTACK);
    gather.reset().stop();
  }
}

//

class SeekToCollectibleGoal extends Goal {
  constructor(owner) {
    super(owner);
  }

  activate() {
    const owner = this.owner;

    // update UI

    //

    if (owner.currentTarget !== null) {
      const arriveBehavior = owner.steering.behaviors[0];
      arriveBehavior.target = owner.currentTarget.position;
      arriveBehavior.active = true;
    } else {
      this.status = Goal.STATUS.FAILED;
    }

    //

    const walk = owner.animations.get(RUN);
    walk.reset().fadeIn(owner.crossFadeDuration);
  }

  execute() {
    const owner = this.owner;

    const squaredDistance = owner.position.squaredDistanceTo(
      owner.currentTarget.position
    );

    if (squaredDistance < 0.25) {
      this.status = Goal.STATUS.COMPLETED;
    }

    // adjust animation speed based on the actual velocity of the girl

    const animation = owner.animations.get(RUN);
    // animation.timeScale = Math.min(0.75, owner.getSpeed() / owner.maxSpeed);
    if (owner.hitPaused && !owner.hit()) {
      const hitAnim = owner.animations.get(HIT);
      hitAnim.stop();
      animation.reset().play();
      owner.hitPaused = false;
    }
  }

  terminate() {
    const arriveBehavior = this.owner.steering.behaviors[0];
    arriveBehavior.active = false;
    this.owner.velocity.set(0, 0, 0);

    const walk = this.owner.animations.get(RUN);
    walk.reset().fadeOut(1);
  }
}

//

export { AttackGoal, RunGoal, DieGoal, HitGoal };
