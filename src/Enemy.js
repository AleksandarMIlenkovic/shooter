/**
 * @author Mugen87 / https://github.com/Mugen87
 */

import * as THREE from "../../../lib/three.module.js";
import { Vehicle, Think, ArriveBehavior, Obstacle } from "./yuka.module.js";
import {
  AttackEvaluator,
  RunEvaluator,
  DieEvaluator,
  HitEvaluator,
} from "./Evaluators.js";
import * as Tween from "./Tween.js";
class Enemy extends Vehicle {
  constructor(
    mixer,
    animations,
    goal,
    target,
    enemy,
    scene,
    playerRef,
    enemyMesh
  ) {
    super();
    this.enemy = enemy;
    this.enemyMesh = enemyMesh;
    this.player = playerRef;
    this.muzzleSprite = null;
    this.maxTurnRate = Math.PI * 0.5;
    this.maxSpeed = 4;
    this.mixer = mixer;
    this.animations = animations;
    this.goal = goal;
    this.target = target;
    this.died = false;
    this._alreadyAnimatedDeath = false;
    this.world = null;
    this.muzzleSpriteAdded = false;
    this._hit = false;
    this.scene = scene;
    this.pickup = null;
    this.healthRemovalTimeout = 3;
    this.ammoRemovalTimeout = 3;
    this.healthAdded = false;
    this.ammoAdded = false;
    TWEEN.autoPlay(true);
    //this.guide = guide;
    // goal-driven agent design
    this.ui = {
      currentGoal: document.getElementById("currentGoal"),
      currentSubgoal: document.getElementById("currentSubgoal"),
      buildingHealth: document.getElementById("healthLeft"),
      ammo: document.getElementById("ammo"),
      ammo_refill: document.getElementById("ammo_refill"),
      health_refill: document.getElementById("health_refill"),
    };
    this.brain = new Think(this);
    this.brain.addEvaluator(new AttackEvaluator());
    this.brain.addEvaluator(new RunEvaluator());

    this.brain.addEvaluator(new DieEvaluator());
    this.brain.addEvaluator(new HitEvaluator());
    // steering

    const arriveBehavior = new ArriveBehavior();
    /* var randomizer = getRandomInt(4);
    switch (randomizer) {
      case 0:
        arriveBehavior.deceleration = 1;
        break;
      case 1:
        arriveBehavior.deceleration = 1.1;
        break;
      case 2:
        arriveBehavior.deceleration = 1.2;
        break;
      case 3:
        arriveBehavior.deceleration = 1.3;
        break;
    }*/
    arriveBehavior.deceleration = 1;
    this.steering.add(arriveBehavior);
    //
    this.health = 100;
    //
    this.boundingSphere = null;
    this.fatigueLevel = 0; // current level of fatigue
    this.runDuration = 1; //  duration of a rest phase in seconds
    this.shootUpDuration = 6; //  duration of a shoot phase in seconds
    this.crossFadeDuration = 0.5; // duration of a crossfade in seconds
    this.currentTarget = this.goal; // current collectible
    this.attackDuration = 2;
    this.hitDuration = 1;
    this.hitPaused = false;
    this.dieDuration = 2;
    this.muzzleDuration = 0;
    this.currentTime = 0; // tracks the current time of an action
    this.deltaTime = 0; // the current time delta value
    this.MAX_FATIGUE = 3; // the girl needs to rest if this amount of fatigue is reached
    TWEEN.autoPlay(true); // simplify the your code
    this.inAttackPosition = false;
    this.paused = false;
  }

  update(delta) {
    if (this.paused) {
      return;
    }
    super.update(delta);
    this.deltaTime = delta;

    this.brain.execute();

    this.brain.arbitrate();

    this.mixer.update(delta);
    if (this.ammoAdded) {
      if (this.currentTime > this.ammoRemovalTimeout) {
        this.ammoRemovalTimeout = 3;
        this.ammoAdded = false;
      } else {
      }
    }
    if (this.healthAdded) {
      if (this.currentTime > this.healthRemovalTimeout) {
        this.healthRemovalTimeout = 3;
        this.healthAdded = false;
      }
    }
    if (this.muzzleSpriteAdded === true) {
      this.muzzleDuration += 1;
      if (this.muzzleDuration >= 20) {
        this.muzzleSprite.visible = false;
        this._renderComponent.remove(this.muzzleSprite);
        this.muzzleDuration = 0;
      }
    }
  }
  shoot() {
    this.inAttackPosition = true;
    if (!this.muzzleSpriteAdded) {
      const loader = new THREE.TextureLoader();
      const texture = loader.load("model/muzzle.png");
      const material = new THREE.SpriteMaterial({ map: texture });
      const sprite = new THREE.Sprite(material);
      sprite.position.set(-0.2, 1.8, 1.4);
      sprite.scale.set(1, 1, 1);
      this._renderComponent.add(sprite);
      this.muzzleSpriteAdded = true;
      this.muzzleSprite = sprite;
    } else {
      this._renderComponent.add(this.muzzleSprite);
      this.muzzleSprite.visible = true;
    }
    var buildingHealth = parseInt(this.ui.buildingHealth.innerHTML) - 20;
    this.ui.buildingHealth.innerHTML = buildingHealth;
  }

  tired() {
    return this.fatigueLevel >= this.MAX_FATIGUE;
  }
  dead() {
    return this.died;
  }
  hit() {
    return this._hit;
  }
  alreadyDead() {
    return this._alreadyAnimatedDeath;
  }
  pause() {}
  unpause() {}
  handleMessage(telegram) {
    if (this.died) return;
    const message = telegram.message;
    switch (this.player.weapon.type) {
      case "garand":
        this.health -= getRandomInt(65);
        break;
      case "MG":
        this.health -= getRandomInt(50);
        break;
      case "sniper":
        this.health -= 105;
    }

    //showBlood(this.enemyMesh, this.scene);
    if (this.health > 0) {
      this._hit = true;
      this.hitPaused = true;
    } else {
      if (this.pickup != null) {
        if (this.pickup.children[0].material) {
          this.pickup.children[0].material.opacity = 1;
          this.healthRemovalTimeout += this.currentTime;
          this.healthAdded = true;
          this.ui.buildingHealth.innerHTML =
            parseInt(this.ui.buildingHealth.innerHTML) + 50;
          if (parseInt(this.ui.buildingHealth.innerHTML) > 100)
            this.ui.buildingHealth.innerHTML = "" + 100;
          let coords = {
            x: 0,
            y: 0,
            z: 0,
            scale: 1,
            rotationX: 0,
            rotationY: 0,
            rotationZ: 0,
          };
          let tween = new TWEEN.Tween(coords)
            .to(
              {
                x: 0,
                y: 15,
                z: 0,
                scale: 10,
                rotationX: THREE.Math.degToRad(90),
                rotationY: 0,
                rotationZ: THREE.Math.degToRad(360),
              },
              1000
            )
            .on(
              "update",
              ({ x, y, z, scale, rotationX, rotationY, rotationZ }) => {
                this.pickup.position.set(x, y, z, scale);
                this.pickup.scale.set(scale, scale, scale);
                this.pickup.rotation.x = rotationX;
                this.pickup.rotation.y = rotationY;
                this.pickup.rotation.z = rotationZ;
              }
            )
            .start();
        } else {
          this.pickup.children[0].children[0].material.opacity = 1;
          this.player.weapon.ammo += getRandomInt(10, 15);
          this.player.weapon.ammoMG += getRandomInt(10, 20);
          this.player.weapon.ammoSniper += getRandomInt(5, 10);
          this.ammoRemovalTimeout += this.currentTime;
          this.ammoAdded = true;
          switch (this.player.weapon.type) {
            case "garand":
              this.ui.ammo.innerHTML = "" + this.player.weapon.ammo;
              break;
            case "MG":
              this.ui.ammo.innerHTML = "" + this.player.weapon.ammoMG;
              break;
            case "sniper":
              this.ui.ammo.innerHTML = "" + this.player.weapon.ammoSniper;
              break;
          }

          let coords = {
            x: 0,
            y: 0,
            z: 0,
            scale: 1,
            rotationX: 0,
            rotationY: 0,
            rotationZ: 0,
          };
          let tween = new TWEEN.Tween(coords)
            .to(
              {
                x: 0,
                y: 15,
                z: 0,
                scale: 7,
                rotationX: THREE.Math.degToRad(0),
                rotationY: THREE.Math.degToRad(90),
                rotationZ: THREE.Math.degToRad(360),
              },
              1000
            )
            .on(
              "update",
              ({ x, y, z, scale, rotationX, rotationY, rotationZ }) => {
                this.pickup.position.set(x, y, z, scale);
                this.pickup.scale.set(scale, scale, scale);
                this.pickup.rotation.x = rotationX;
                this.pickup.rotation.y = rotationY;
                this.pickup.rotation.z = rotationZ;
              }
            )
            .start();
        }
      }
      this.died = true;
      this.scene.remove(this.goal);
      this.enemy.remove(this.enemy.children[3]);
    }

    return true;
  }
}

function getRandomInt(max) {
  return Math.floor(Math.random() * Math.floor(max));
}
function getRandomInteger(min, max) {
  //min = Math.ceil(min);
  // max = Math.floor(max);
  return Math.random() * (max - min + 1) + min;
}
function showBlood(mesh, scene) {
  let coords = {
    x: mesh.position.x,
    y: mesh.position.y,
    z: mesh.position.z,
  };
  for (let i = 0; i < 4; i++) {
    const particleGeometry = new THREE.SphereGeometry(0.1, 0.1, 0.1);
    const particleMaterial = new THREE.MeshPhongMaterial({ color: 0xff0000 });
    particleMaterial.transparent = false;
    const particleMesh = new THREE.Mesh(particleGeometry, particleMaterial);
    particleMesh.castShadow = true;
    particleMesh.receiveShadow = false;
    mesh.add(particleMesh);
    particleMesh.position.set(
      mesh.position.x,
      mesh.position.y + 2,
      mesh.position.z
    );
    let tween = new TWEEN.Tween(coords)
      .to(
        {
          x: mesh.position.x - getRandomInteger(0.25, 0.5),
          y: mesh.position.y + getRandomInteger(2.25, 2.5),
          z: mesh.position.z - getRandomInteger(0.25, 0.5),
        },
        300
      )
      .on("update", ({ x, y, z }) => {
        particleMesh.position.set(x, y, z);
      })
      .on("complete", () => {
        mesh.remove(particleMesh);
      })
      .start();
  }
}
export { Enemy };
