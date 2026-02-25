/**
 * @author Mugen87 / https://github.com/Mugen87
 */

import { GameEntity, Ray, Vector3 } from "./yuka.module.js";
import world from "./World.js";

const intersectionPoint = new Vector3();
const target = new Vector3();

class Blaster extends GameEntity {
  constructor(owner = null) {
    super(owner);
    this.type = "garand";
    this.owner = owner;
    this.isAutoWeapon = false;
    this.status = STATUS.READY;
    this.isReloading = false;
    this.roundsLeft = 12;
    this.roundsPerClip = 12;
    this.roundsMGLeft = 50;
    this.roundsMGPerClip = 50;
    this.roundsSniperLeft = 5;
    this.roundsSniperPerClip = 5;
    this.ammo = 48;
    this.maxAmmo = 96;
    this.ammoMG = 50;
    this.maxAmmoMG = 100;
    this.ammoSniper = 10;
    this.maxAmmoSniper = 15;

    // times are in seconds

    this.shotTime = 0.2;
    this.reloadTime = 1.5;
    this.muzzleFireTime = 0.1;

    this.currentTime = 0;
    this.endTimeShot = Infinity;
    this.endTimeReload = Infinity;
    this.endTimeMuzzleFire = Infinity;

    this.animations = new Map();
    this.sounds = new Map();
    this.muzzleSprite = null;
    this.shootPressed = false;
    this.ui = {
      roundsLeft: document.getElementById("roundsLeft"),
      ammo: document.getElementById("ammo"),
    };

    this.updateUI();
  }
  restart() {
    this.type = "garand";
    this.isAutoWeapon = false;
    this.status = STATUS.READY;
    this.isReloading = false;
    this.roundsLeft = 12;
    this.roundsPerClip = 12;
    this.roundsMGLeft = 50;
    this.roundsMGPerClip = 50;
    this.roundsSniperLeft = 5;
    this.roundsSniperPerClip = 5;
    this.ammo = 48;
    this.maxAmmo = 96;
    this.ammoMG = 50;
    this.maxAmmoMG = 100;
    this.ammoSniper = 10;
    this.maxAmmoSniper = 15;
    this.updateUI();
  }
  update(delta) {
    this.currentTime += delta;
    // check reload
    if (this.currentTime >= this.endTimeReload) {
      let toReload = null;
      switch (this.type) {
        case "garand":
          toReload = this.roundsPerClip - this.roundsLeft;
          this.isReloading = false;
          if (this.ammo >= toReload) {
            this.roundsLeft = this.roundsPerClip;
            this.ammo -= toReload;
          } else {
            this.roundsLeft += this.ammo;
            this.ammo = 0;
          }
          break;
        case "MG":
          toReload = this.roundsMGPerClip - this.roundsMGLeft;
          this.isReloading = false;
          if (this.ammoMG >= toReload) {
            this.roundsMGLeft = this.roundsMGPerClip;
            this.ammoMG -= toReload;
          } else {
            this.roundsMGLeft += this.ammoMG;
            this.ammoMG = 0;
          }
          break;
        case "sniper":
          toReload = this.roundsSniperPerClip - this.roundsSniperLeft;
          this.isReloading = false;
          if (this.ammoSniper >= toReload) {
            this.roundsSniperLeft = this.roundsSniperPerClip;
            this.ammoSniper -= toReload;
          } else {
            this.roundsSniperLeft += this.ammoSniper;
            this.ammoSniper = 0;
          }
          break;
      }

      this.status = STATUS.READY;
      this.updateUI();

      this.endTimeReload = Infinity;
    }

    // check muzzle fire

    if (this.currentTime >= this.endTimeMuzzleFire) {
      this.muzzleSprite.visible = false;
      this.endTimeMuzzleFire = Infinity;
    }

    // check shoot

    if (this.currentTime >= this.endTimeShot) {
      switch (this.type) {
        case "garand":
          if (this.roundsLeft === 0) {
            this.status = STATUS.EMPTY;
          } else {
            this.status = STATUS.READY;
          }
          break;
        case "MG":
          if (this.roundsMGLeft === 0) {
            this.status = STATUS.EMPTY;
          } else {
            this.status = STATUS.READY;
          }
          break;
        case "sniper":
          if (this.roundsSniperLeft === 0) {
            this.status = STATUS.EMPTY;
          } else {
            this.status = STATUS.READY;
          }
          break;
      }

      this.endTimeShot = Infinity;
    }
    if (this.isAutoWeapon && this.shootPressed) this.shoot();
    return this;
  }

  reload() {
    switch (this.type) {
      case "garand":
        if (
          (this.status === STATUS.READY || this.status === STATUS.EMPTY) &&
          this.ammo > 0
        ) {
          this.status = STATUS.RELOAD;

          // audio

          const audio = this.sounds.get("reload");

          if (audio.isPlaying === true) audio.stop();

          audio.play();

          // animation

          const animation = this.animations.get("reload");
          animation.stop();
          animation.play();

          //

          this.endTimeReload = this.currentTime + this.reloadTime;
        }
        break;

      case "MG":
        if (
          (this.status === STATUS.READY || this.status === STATUS.EMPTY) &&
          this.ammoMG > 0
        ) {
          this.status = STATUS.RELOAD;

          // audio

          const audio = this.sounds.get("reload");

          if (audio.isPlaying === true) audio.stop();

          audio.play();

          // animation

          const animation = this.animations.get("reload");
          animation.stop();
          animation.play();

          //

          this.endTimeReload = this.currentTime + this.reloadTime;
        }
        break;

      case "sniper":
        if (
          (this.status === STATUS.READY || this.status === STATUS.EMPTY) &&
          this.ammoSniper > 0
        ) {
          this.status = STATUS.RELOAD;

          // audio

          const audio = this.sounds.get("reload");

          if (audio.isPlaying === true) audio.stop();

          audio.play();

          // animation

          const animation = this.animations.get("reload");
          animation.stop();
          animation.play();

          //

          this.endTimeReload = this.currentTime + this.reloadTime;
        }

        break;
    }
    return this;
  }

  shoot() {
    if (this.status === STATUS.READY) {
      this.status = STATUS.SHOT;

      // audio

      const audioGarand = this.sounds.get("shot");
      const audioMG = this.sounds.get("shotMG");
      const audioSniper = this.sounds.get("shotSniper");
      switch (this.type) {
        case "garand":
          if (audioGarand.isPlaying === true) audioGarand.stop();
          audioGarand.play();
          break;
        case "MG":
          if (audioMG.isPlaying === true) audioMG.stop();
          audioMG.play();
          break;
        case "sniper":
          if (audioSniper.isPlaying === true) audioSniper.stop();
          audioSniper.play();
          break;
      }

      // animation

      const animation = this.animations.get("shot");
      animation.stop();
      animation.play();

      // muzzle fire

      this.muzzleSprite.visible = true;
      this.muzzleSprite.material.rotation = Math.random() * Math.PI;

      this.endTimeMuzzleFire = this.currentTime + this.muzzleFireTime;

      // adjust ammo

      const owner = this.owner;
      const head = owner.head;

      const ray = new Ray();

      // first calculate a ray that represents the actual look direction from the head position

      ray.origin.extractPositionFromMatrix(head.worldMatrix);
      owner.getDirection(ray.direction);

      // determine closest intersection point with world object

      const result = world.intersectRay(ray, intersectionPoint);

      // now calculate the distance to the closest intersection point. if no point was found,
      // choose a point on the ray far away from the origin

      const distance =
        result === null ? 1000 : ray.origin.distanceTo(intersectionPoint);

      // now let's change the origin to the weapon's position.

      target.copy(ray.origin).add(ray.direction.multiplyScalar(distance));
      ray.origin.extractPositionFromMatrix(this.worldMatrix);
      ray.direction.subVectors(target, ray.origin).normalize();

      //
      world.addBullet(owner, ray);
      switch (this.type) {
        case "garand":
          this.roundsLeft--;
          break;
        case "MG":
          this.roundsMGLeft--;
          break;
        case "sniper":
          this.roundsSniperLeft--;
          break;
      }

      this.endTimeShot = this.currentTime + this.shotTime;

      this.updateUI();
    } else if ((this.status = STATUS.EMPTY)) {
      switch (this.type) {
        case "garand":
          if (this.roundsLeft === 0 && !this.isReloading) {
            this.reload();
            if (this.ammo > 0) this.isReloading = true;
          }
          break;
        case "MG":
          if (this.roundsMGLeft === 0 && !this.isReloading) {
            this.reload();
            if (this.ammoMG > 0) this.isReloading = true;
          }
          break;
        case "sniper":
          if (this.roundsSniperLeft === 0 && !this.isReloading) {
            this.reload();
            if (this.ammoSniper > 0) this.isReloading = true;
          }
          break;
      }
    }
    return this;
  }

  updateUI() {
    switch (this.type) {
      case "garand":
        this.ui.roundsLeft.textContent = this.roundsLeft;
        this.ui.ammo.textContent = this.ammo;
        break;
      case "MG":
        this.ui.roundsLeft.textContent = this.roundsMGLeft;
        this.ui.ammo.textContent = this.ammoMG;
        break;
      case "sniper":
        this.ui.roundsLeft.textContent = this.roundsSniperLeft;
        this.ui.ammo.textContent = this.ammoSniper;
        break;
    }
  }
}

const STATUS = Object.freeze({
  READY: "ready", // the blaster is ready for the next action
  SHOT: "shot", // the blaster is firing
  RELOAD: "reload", // the blaster is reloading
  EMPTY: "empty", // the blaster is empty
});

export { Blaster };
