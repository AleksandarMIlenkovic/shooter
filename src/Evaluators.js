/**
 * @author Mugen87 / https://github.com/Mugen87
 */

import { GoalEvaluator } from "./yuka.module.js";

import { RunGoal, AttackGoal, DieGoal, HitGoal } from "./Goals.js";
class RunEvaluator extends GoalEvaluator {
  calculateDesirability(girl) {
    return girl.dead() === true ? 0 : 1;
  }

  setGoal(girl) {
    const currentSubgoal = girl.brain.currentSubgoal();
    if (girl.dead() === true) girl.brain.clearSubgoals();

    if (currentSubgoal instanceof RunGoal === false) {
      // if (girl.alreadyDead) return;
      girl.brain.clearSubgoals();
      if (girl.dead() === false) girl.brain.addSubgoal(new RunGoal(girl));
    }
  }
}
class AttackEvaluator extends GoalEvaluator {
  calculateDesirability(girl) {
    if (girl.dead() === true) return 0;
    else if (girl._hit === true) return 0;
    else return girl.tired() === true ? 1 : 0;
    //return 1;
  }

  setGoal(girl) {
    const currentSubgoal = girl.brain.currentSubgoal();
    if (currentSubgoal instanceof AttackGoal === false) {
      girl.brain.clearSubgoals();
      if (girl.dead() !== true) girl.brain.addSubgoal(new AttackGoal(girl));
    }
  }
}
class DieEvaluator extends GoalEvaluator {
  calculateDesirability(girl) {
    return girl.dead() === true ? 2 : 0;
  }

  setGoal(girl) {
    const currentSubgoal = girl.brain.currentSubgoal();

    if (currentSubgoal instanceof DieGoal === false && !girl.alreadyDead()) {
      girl.brain.clearSubgoals();
      girl.brain.addSubgoal(new DieGoal(girl));
    }
  }
}
class HitEvaluator extends GoalEvaluator {
  calculateDesirability(girl) {
    if (girl.alreadyDead() === true) return 0;
    else return girl.hit() === true ? 1 : 0;
  }

  setGoal(girl) {
    const currentSubgoal = girl.brain.currentSubgoal();
    if (currentSubgoal instanceof HitGoal === false) {
      girl.brain.clearSubgoals();
      girl.brain.addSubgoal(new HitGoal(girl));
    }
  }
}

export { RunEvaluator, AttackEvaluator, HitEvaluator, DieEvaluator };
