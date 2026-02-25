/**
 * @author Mugen87 / https://github.com/Mugen87
 */

import { Vector3 } from "./yuka.module.js";
import * as THREE from "../../../lib/three.module.js";
import { Bullet } from "./Bullet.js";
import { Enemy } from "./Enemy.js";
import * as Tween from "./Tween.js";
import { Player } from "./Player.js";
const closestPoint = new Vector3();
const target = new Vector3();
class World {
  constructor() {
    this.maxBulletHoles = 20;
    this.entityManager = null;
    this.scene = null;
    this.enemies = new Array();
    this.obstacles = new Array();
    this.bulletHoles = new Array();
    this.renderComponents = new Map();
    this.camera = null;
    this.player = null;
    this.ground = null;
    this._setupRenderComponents();
  }

  add(entity) {
    this.entityManager.add(entity);
    if (entity.name == "Player") {
      this.player = entity;
    }
    //if (entity.name == "ground") this.ground = entity;
    if (entity.name.substring(0, 5) === "Enemy") {
      console.log("addingEnnemy");
      this.enemies.push(entity);
    }

    if (entity.geometry) {
      this.obstacles.push(entity);
    }
  }

  remove(entity) {
    this.entityManager.remove(entity);

    if (entity._renderComponent !== null) {
      this.scene.remove(entity._renderComponent);
    }

    if (entity.geometry) {
      const index = this.obstacles.indexOf(entity.geometry);

      if (index !== -1) this.obstacles.splice(index, 1);
    }
  }
  removeEnemy(entity) {
    for (let i = 0, l = this.enemies.length; i < l; i++) {
      if (entity === this.enemies[i]) {
        this.enemies.splice(i, 1);
        this.remove(entity);
      }
    }
  }

  addBullet(owner, ray) {
    const renderComponent = this.renderComponents.get("bulletLine").clone();

    const bullet = new Bullet(owner, ray);
    bullet.setRenderComponent(renderComponent, sync);
    this.add(bullet);
  }

  addBulletHole(position, normal, audio) {
    const bulletHole = this.renderComponents.get("bulletHole").clone();
    //bulletHole.add(audio);

    const s = 0.001 + Math.random() * 0.0005;
    bulletHole.scale.set(s, s, s);

    bulletHole.position.copy(position);
    bulletHole.updateMatrix();
    target.copy(position).add(normal);
    bulletHole.updateMatrix();
    bulletHole.lookAt(target.x, target.y, target.z);

    if (this.bulletHoles.length >= this.maxBulletHoles) {
      const toRemove = this.bulletHoles.shift();
      this.scene.remove(toRemove);
    }

    this.bulletHoles.push(bulletHole);
    this.scene.add(bulletHole);
    let coords = {
      x: position.x,
      y: position.y,
      z: position.z,
    };
    for (let i = 0; i < 4; i++) {
      const particleGeometry = new THREE.SphereGeometry(0.1, 0.32, 0.32);
      const particleMaterial = new THREE.MeshPhongMaterial({ color: 0x999999 });
      const particleMesh = new THREE.Mesh(particleGeometry, particleMaterial);
      particleMesh.castShadow = true;
      particleMesh.receiveShadow = false;
      this.scene.add(particleMesh);
      particleMesh.position.set(position.x, position.y, position.z);
      let tween = new TWEEN.Tween(coords)
        .to(
          {
            x: position.x + getRandomInteger(-1, 1),
            y: position.y + getRandomInteger(1, 2),
            z: position.z + getRandomInteger(-1, 1),
          },
          300
        )
        .on("update", ({ x, y, z }) => {
          particleMesh.position.set(x, y, z);
        })
        .on("complete", () => {
          this.scene.remove(particleMesh);
        })
        .start();
    }
  }
  addExplosionEffect(pos) {
    let coords = {
      x: pos.x,
      y: pos.y,
      z: pos.z,
    };
    for (let i = 0; i < 30; i++) {
      const particleGeometry = new THREE.BoxGeometry(0.05, 0.32, 0.32);
      const particleMaterial = new THREE.MeshPhongMaterial({ color: 0x999999 });
      const particleMesh = new THREE.Mesh(particleGeometry, particleMaterial);
      particleMesh.castShadow = true;
      particleMesh.receiveShadow = false;
      this.scene.add(particleMesh);
      particleMesh.position.set(pos.x, pos.y, pos.z);
      let tween = new TWEEN.Tween(coords)
        .to(
          {
            x: pos.x + getRandomInteger(-1, 5),
            y: pos.y + getRandomInteger(2, 8),
            z: pos.z + getRandomInteger(-1, 5),
          },
          1000
        )
        .on("update", ({ x, y, z }) => {
          particleMesh.position.set(x, y, z);
        })
        .on("complete", () => {
          this.scene.remove(particleMesh);
        })
        .start();
    }
  }
  addExplosion() {
    if (this.enemies.length > 0) {
      let randomPosition = Math.round(
        getRandomInteger(0, this.enemies.length - 1)
      );
      let ennemy = null;
      if (typeof this.enemies[randomPosition] === "undefined") {
        this.addExplosion();
        return;
      } else {
        ennemy = this.enemies[randomPosition];
      }
      let explosionPosition = new Vector3(
        ennemy.position.x + getRandomInteger(-3, 3),
        0,
        ennemy.position.z + getRandomInteger(-3, 3)
      );
      this.addExplosionEffect(explosionPosition);
      for (let i = 0, l = this.enemies.length; i < l; i++) {
        const diffPos = explosionPosition
          .clone()
          .sub(this.enemies[i].position.clone());
        const d = diffPos.length();
        if (d < 5) {
          this.player.sendMessage(this.enemies[i], "hit");
          console.log("hit", this.enemies[i]);
        }
      }
    }
  }
  intersectEnemy(ray, intersectionPoint, normal = null) {
    const enemies = this.enemies;
    let minDistance = Infinity;
    let closestObstacle = null;
    for (let i = 0, l = enemies.length; i < l; i++) {
      const enemy = enemies[i];
      let raycast = new THREE.Raycaster();
      let mouse = new THREE.Vector2(
        (window.innerWidth / 2 / window.innerWidth) * 2 - 1,
        -((window.innerHeight / 2 / window.innerHeight) * 2 - 1)
      );

      raycast.setFromCamera(mouse, this.camera);
      let intersects = raycast.intersectObjects(
        enemy._renderComponent.children //.target.children[0].children[2].children[0]
      );
      if (intersects.length) {
        closestObstacle = enemy;
        break;
      }
    }

    return closestObstacle === null ? null : closestObstacle;
  }
  intersectRay(ray, intersectionPoint, normal = null) {
    const obstacles = this.obstacles;
    let minDistance = Infinity;
    let closestObstacle = null;

    for (let i = 0, l = obstacles.length; i < l; i++) {
      const obstalce = obstacles[i];

      if (obstalce.intersectRay(ray, intersectionPoint, normal) !== null) {
        const squaredDistance = intersectionPoint.squaredDistanceTo(ray.origin);
        console.log("intersected", obstalce);
        if (squaredDistance < minDistance) {
          minDistance = squaredDistance;
          closestPoint.copy(intersectionPoint);
          // closestObstacle = obstalce;
        }
      }
      let raycast = new THREE.Raycaster();
      let mouse = new THREE.Vector2(
        (window.innerWidth / 2 / window.innerWidth) * 2 - 1,
        -((window.innerHeight / 2 / window.innerHeight) * 2 - 1)
      );
      raycast.setFromCamera(mouse, this.camera);

      let intersects = raycast.intersectObject(
        obstalce._renderComponent //.target.children[0].children[2].children[0]
      );
      if (intersects.length) {
        closestObstacle = obstalce;
        closestPoint.copy(intersectionPoint);

        if (obstalce.name === "Ground")
          this.addBulletHole(intersectionPoint, ray);
        else {
          this.addBulletHole(intersectionPoint, ray);
          break;
        }
      }
    }

    return closestObstacle === null ? null : closestObstacle;
  }

  _setupRenderComponents() {
    const loader = new THREE.TextureLoader();

    // bullet hole

    const texture = loader.load("model/bulletHole.png");
    // texture.minFilter = THREE.LinearFilter;
    const bulletHoleGeometry = new THREE.PlaneBufferGeometry(1, 1);
    const bulletHoleMaterial = new THREE.MeshLambertMaterial({
      map: texture,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -4,
    });

    const bulletHole = new THREE.Mesh(bulletHoleGeometry, bulletHoleMaterial);
    bulletHole.matrixAutoUpdate = false;

    this.renderComponents.set("bulletHole", bulletHole);

    // bullet line

    const bulletLineGeometry = new THREE.BufferGeometry();
    const bulletLineMaterial = new THREE.LineBasicMaterial({ color: 0xfbf8e6 });

    bulletLineGeometry.setFromPoints([
      new THREE.Vector3(),
      new THREE.Vector3(0, 1, -1),
    ]);

    const bulletLine = new THREE.LineSegments(
      bulletLineGeometry,
      bulletLineMaterial
    );
    bulletLine.matrixAutoUpdate = true;

    this.renderComponents.set("bulletLine", bulletLine);
  }
}

function sync(entity, renderComponent) {
  renderComponent.matrix.copy(entity.worldMatrix);
}
function getRandomInteger(min, max) {
  //min = Math.ceil(min);
  // max = Math.floor(max);
  return Math.random() * (max - min + 1) + min;
}
export default new World();
