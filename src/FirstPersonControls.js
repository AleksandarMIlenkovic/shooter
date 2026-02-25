/**
 * @author Mugen87 / https://github.com/Mugen87
 */

import { EventDispatcher, Vector3, Logger } from "./yuka.module.js";

const PI05 = Math.PI / 2;
const direction = new Vector3();
const velocity = new Vector3();

let currentSign = 1;
let elapsedTime = 0;
let data = null;
class FirstPersonControls extends EventDispatcher {
  constructor(owner = null, joystick = null) {
    super();
    this.owner = owner;
    this.isPaused = false;
    this.zoomFactor = 15;
    this.mobileController = joystick;
    this.zoomed = false;
    this.movementX = 0; // mouse left/right
    this.movementY = 0; // mouse up/down
    this.initialZoom = 0;
    this.lookingSpeed = 1;
    this.brakingPower = 10;
    this.headMovement = 0.75;
    this.input = {
      forward: false,
      backward: false,
      right: false,
      left: false,
    };

    this.sounds = new Map();

    if (!isMobileDevice()) {
      this._pointerlockChangeHandler = onPointerlockChange.bind(this);
      this._pointerlockErrorHandler = onPointerlockError.bind(this);
      this._keyDownHandler = onKeyDown.bind(this);
      this._keyUpHandler = onKeyUp.bind(this);
      this._mouseDownHandler = onMouseDown.bind(this);
      this._mouseUpHandler = onMouseUp.bind(this);
      this._mouseMoveHandler = onMouseMove.bind(this);
    } else {
      this._touchMoveHandler = onTouchMove.bind(this);
      this._touchDownHandler = onTouchEnd.bind(this);
      this._touchStartHandler = onTouchStart.bind(this);
    }
  }

  connect() {
    this.initialZoom = 45; //this.owner.camera.fov;
    if (!isMobileDevice()) {
      document.addEventListener("mousedown", this._mouseDownHandler, false);
      document.addEventListener("mouseup", this._mouseUpHandler, false);
      document.addEventListener("keydown", this._keyDownHandler, false);
      document.addEventListener("keyup", this._keyUpHandler, false);
      document.addEventListener(
        "pointerlockchange",
        this._pointerlockChangeHandler,
        false
      );
      document.addEventListener(
        "pointerlockerror",
        this._pointerlockErrorHandler,
        false
      );
      document.addEventListener("mousemove", this._mouseMoveHandler, false);
      document.body.requestPointerLock();
    } else {
      document.addEventListener("touchend", this._touchDownHandler, false);
      document.addEventListener("touchmove", this._touchMoveHandler, false);
      document.addEventListener("touchstart", this._touchStartHandler, false);
    }
  }
  zoom() {
    if (!this.zoomed) {
      this.owner.camera.fov -= this.zoomFactor;
      this.zoomed = true;
    } else {
      this.owner.camera.fov += this.zoomFactor;
      this.zoomed = false;
    }
  }
  resetZoom() {
    this.owner.camera.fov = 45;
    this.zoomed = false;
    this.owner.camera.updateProjectionMatrix();
  }
  disconnect() {
    if (!isMobileDevice()) {
      document.removeEventListener("mousedown", this._mouseDownHandler, false);
      document.removeEventListener("mouseup", this._mouseUpHandler, false);
      document.removeEventListener("mousemove", this._mouseMoveHandler, false);
      document.removeEventListener(
        "pointerlockchange",
        this._pointerlockChangeHandler,
        false
      );
      document.removeEventListener(
        "pointerlockerror",
        this._pointerlockErrorHandler,
        false
      );
      document.removeEventListener("keydown", this._keyDownHandler, false);
      document.removeEventListener("keyup", this._keyUpHandler, false);
    } else {
      document.removeEventListener("touchend", this._touchDownHandler, false);
      document.removeEventListener("touchmove", this._touchMoveHandler, false);
      document.removeEventListener(
        "touchstart",
        this._touchStartHandler,
        false
      );
    }
  }

  update(delta) {
    const input = this.input;
    const owner = this.owner;
    this.mobileController.draw();
    data = this.mobileController.getAxis();
    if (data != null) {
      this.movementX -= data.x * 0.02;
      this.movementY -= data.y * 0.02;

      this.owner.rotation.fromEuler(0, this.movementX, 0);
      this.owner.head.rotation.fromEuler(this.movementY, 0, 0); // pitch
    }
    velocity.x -= velocity.x * this.brakingPower * delta;
    velocity.z -= velocity.z * this.brakingPower * delta;

    //direction.z = Number( input.forward ) - Number( input.backward );
    //direction.x = Number( input.left ) - Number( input.right );
    direction.normalize();

    //if ( input.forward || input.backward ) velocity.z -= direction.z * owner.maxSpeed * delta;
    //if ( input.left || input.right ) velocity.x -= direction.x * owner.maxSpeed * delta;

    owner.velocity.copy(velocity).applyRotation(owner.rotation);

    //

    const speed = owner.getSpeed();
    elapsedTime += delta * speed; // scale delta with movement speed

    const motion = Math.sin(elapsedTime * this.headMovement);

    this._updateHead(motion);
    this._updateWeapon(motion);
  }

  setRotation(yaw, pitch) {
    this.movementX = yaw;
    this.movementY = pitch;

    this.owner.rotation.fromEuler(0, this.movementX, 0);
    this.owner.head.rotation.fromEuler(this.movementY, 0, 0);
  }

  _updateHead(motion) {
    const owner = this.owner;
    const headContainer = owner.headContainer;

    // some simple head bobbing

    headContainer.position.x = motion * 0.14;
    headContainer.position.y = Math.abs(motion) * 0.12;

    //

    const sign = Math.sign(Math.cos(elapsedTime * this.headMovement));

    if (sign < currentSign) {
      currentSign = sign;

      // const audio = this.sounds.get("rightStep");
      //audio.play();
    }

    if (sign > currentSign) {
      currentSign = sign;

      //const audio = this.sounds.get("leftStep");
      // audio.play();
    }
  }

  _updateWeapon(motion) {
    const owner = this.owner;
    const weaponContainer = owner.weaponContainer;
    weaponContainer.position.x = motion * 0.005;
    weaponContainer.position.y = Math.abs(motion) * 0.002;
  }
}
function isMobileDevice() {
  return (
    typeof window.orientation !== "undefined" ||
    navigator.userAgent.indexOf("IEMobile") !== -1
  );
}
// handlers
function onTouchStart(event) {
  if (
    this.owner.weapon.isAutoWeapon &&
    event.target === document.getElementById("shootBtn")
  ) {
    this.owner.weapon.shoot();
    this.owner.weapon.shootPressed = true;
  }
}
function onPointerlockChange() {
  Logger.warn("YUKA.Player: Lock");
  if (document.pointerLockElement === document.body) {
    this.connect();
    this.dispatchEvent({ type: "lock" });
  } else {
    this.disconnect();
    this.dispatchEvent({ type: "unlock" });
  }
}

function onPointerlockError() {
  Logger.warn("YUKA.Player: Unable to use Pointer Lock API.");
}

function onTouchEnd(event) {
  if (event.target === document.getElementById("zoomBtn")) {
    if (!this.zoomed) {
      this.owner.camera.fov -= this.zoomFactor;
      this.zoomed = true;
    } else {
      this.owner.camera.fov += this.zoomFactor;
      this.zoomed = false;
    }
    this.owner.camera.updateProjectionMatrix();

    return;
  } else if (event.target === document.getElementById("shootBtn")) {
    if (!this.owner.weapon.shootPressed) this.owner.weapon.shoot();
    else this.owner.weapon.shootPressed = false;
  }
}
function onMouseUp(event) {
  if (this.owner.weapon.isAutoWeapon && event.which === 1) {
    this.owner.weapon.shootPressed = false;
    this.owner.weapon.shoot();
  }
}
function onMouseDown(event) {
  if (event.which === 1) {
    if (this.owner.weapon.isAutoWeapon) {
      this.owner.weapon.shootPressed = true;
    } else this.owner.weapon.shoot();
  } else if (event.which === 3) {
    if (!this.zoomed) {
      this.owner.camera.fov -= this.zoomFactor;
      this.zoomed = true;
    } else {
      this.owner.camera.fov += this.zoomFactor;
      this.zoomed = false;
    }
    this.owner.camera.updateProjectionMatrix();
  }
}
let multiplier = 0.00004;
function onTouchMove(event) {
  /*if (this.owner.camera.fov <= this.initialZoom - 20)
    this.owner.camera.fov = this.initialZoom - 20;
  else {
    this.owner.camera.fov -= 0.5;
    if (this.multiplier < 0.00001) this.multiplier = 0.00001;
    else this.multiplier -= 0.000005;
    if (this.lookingSpeed < 0.2) this.lookingSpeed = 0.2;
    else this.lookingSpeed -= 0.05;
  }*/
}

function onMouseMove(event) {
  this.movementX -= event.movementX * 0.001 * this.lookingSpeed;
  this.movementY -= event.movementY * 0.001 * this.lookingSpeed;

  this.movementY = Math.max(-PI05, Math.min(PI05, this.movementY));

  this.owner.rotation.fromEuler(0, this.movementX, 0); // yaw
  this.owner.head.rotation.fromEuler(this.movementY, 0, 0); // pitch
}

function onKeyDown(event) {
  switch (event.keyCode) {
    case 32: //space
      this.dispatchEvent({ type: "startArtilery" });
    case 38: // up
    case 87: // w
      this.input.forward = true;
      break;

    case 37: // left
    case 65: // a
      this.input.left = true;
      break;

    case 40: // down
    case 83: // s
      this.input.backward = true;
      break;

    case 39: // right
    case 68: // d
      this.input.right = true;
      break;

    case 82: // r
      this.owner.weapon.reload();
      break;
  }
}

function onKeyUp(event) {
  switch (event.keyCode) {
    case 38: // up
    case 87: // w
      this.input.forward = false;
      break;

    case 37: // left
    case 65: // a
      this.input.left = false;
      break;

    case 40: // down
    case 83: // s
      this.input.backward = false;
      break;

    case 39: // right
    case 68: // d
      this.input.right = false;
      break;
  }
}

export { FirstPersonControls };
