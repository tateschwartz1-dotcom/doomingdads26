(function () {
  "use strict";

  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");
  const screen = document.getElementById("screen");
  const screenTitle = document.getElementById("screenTitle");
  const screenBody = document.getElementById("screenBody");
  const panelActions = document.getElementById("panelActions");
  const startButton = document.getElementById("startButton");
  const menuButton = document.getElementById("menuButton");
  const topActions = document.querySelector(".top-actions");
  const hud = document.getElementById("hud");
  const scoreText = document.getElementById("scoreText");
  const waveText = document.getElementById("waveText");
  const heartText = document.getElementById("heartText");
  const bestText = document.getElementById("bestText");
  const energyFill = document.getElementById("energyFill");
  const toast = document.getElementById("toast");
  const cursor = { x: 0, y: 0, active: false };

  const TAU = Math.PI * 2;
  const STORAGE_KEY = "doomingDadBestScore";
  const keys = new Set();
  const images = new Map();

  const portraits = [
    { key: "paul", name: "Paul", file: "Paul.jpg", color: "#d8a63f" },
    { key: "babycorn", name: "Babycorn", file: "Babycorn.jpg", color: "#64d2a3" },
    { key: "bubble", name: "Bubble Monster", file: "BubbleMonster.JPG", color: "#6ec6ff" },
    { key: "card", name: "Card Shark", file: "CardShark.JPG", color: "#ff6b8a" },
    { key: "cat", name: "Cat", file: "Cat.jpg", color: "#f4d35e" },
    { key: "rancheros", name: "Dos Rancheros", file: "DosRancheros.jpg", color: "#ff9f43" },
    { key: "witch", name: "Evil Witch", file: "EvilWitch.jpg", color: "#c084fc" },
    { key: "food", name: "Food Monster", file: "FoodMonster.jpg", color: "#f97316" },
    { key: "mime", name: "Mr. Mime", file: "MrMime.jpg", color: "#f4f0e8" },
    { key: "mystery", name: "Mystery Box", file: "MysteryBox.JPG", color: "#fb7185" },
    { key: "popcorn", name: "Popcorn", file: "Popcorn.JPG", color: "#fde68a" },
    { key: "soleil", name: "Soleil", file: "Soleil.JPG", color: "#60a5fa" },
    { key: "sunmonkey", name: "Sun Monkey", file: "SunMonkey.JPG", color: "#facc15" },
    { key: "tate", name: "Tate", file: "Tate.JPG", color: "#a78bfa" }
  ];

  const portraitByKey = new Map(portraits.map((portrait) => [portrait.key, portrait]));

  const enemyDefs = {
    babycorn: { hp: 2, speed: 126, radius: 20, points: 70, unlock: 1, weight: 7, role: "basic" },
    bubble: { hp: 5, speed: 78, radius: 29, points: 160, unlock: 2, weight: 4, role: "bubble" },
    card: { hp: 4, speed: 92, radius: 27, points: 160, unlock: 2, weight: 4, role: "card" },
    cat: { hp: 5, speed: 82, radius: 30, points: 130, unlock: 1, weight: 4, role: "basic" },
    rancheros: { hp: 10, speed: 62, radius: 36, points: 220, unlock: 2, weight: 3, role: "bulky" },
    witch: { hp: 6, speed: 70, radius: 30, points: 260, unlock: 4, weight: 3, role: "witch" },
    food: { hp: 5, speed: 84, radius: 29, points: 170, unlock: 3, weight: 4, role: "food" },
    mime: { hp: 5, speed: 76, radius: 29, points: 180, unlock: 3, weight: 4, role: "mime" },
    mystery: { hp: 5, speed: 66, radius: 31, points: 190, unlock: 5, weight: 3, role: "mystery" },
    popcorn: { hp: 4, speed: 95, radius: 29, points: 165, unlock: 4, weight: 4, role: "popcorn" },
    soleil: { hp: 3, speed: 106, radius: 25, points: 95, unlock: 1, weight: 5, role: "basic" },
    sunmonkey: { hp: 5, speed: 0, radius: 29, points: 210, unlock: 4, weight: 3, role: "jumper" },
    tate: { hp: 3, speed: 116, radius: 25, points: 95, unlock: 1, weight: 5, role: "basic" }
  };

  const roomThemes = [
    {
      name: "Living Room",
      floor: "#3f5b51",
      wall: "#b8895d",
      accent: "#d8a63f",
      obstacles(room) {
        return [
          capsule(room, 0.08, 0.34, 0.28, 0.12, "#7f4f36", "Couch"),
          oval(room, 0.26, 0.62, 0.14, 0.12, "#b08968", "Table"),
          rect(room, 0.72, 0.23, 0.18, 0.09, "#273449", "TV"),
          capsule(room, 0.7, 0.7, 0.19, 0.1, "#704214", "Cabinet"),
          circle(room, 0.6, 0.28, 0.045, "#8d99ae", "Chair")
        ];
      }
    },
    {
      name: "Kitchen",
      floor: "#66717e",
      wall: "#d5c0a0",
      accent: "#68a691",
      obstacles(room) {
        return [
          capsule(room, 0.07, 0.17, 0.24, 0.1, "#6b7280", "Counter"),
          capsule(room, 0.07, 0.3, 0.13, 0.22, "#6b7280", "Counter"),
          rect(room, 0.72, 0.18, 0.15, 0.13, "#9ca3af", "Fridge"),
          capsule(room, 0.68, 0.7, 0.24, 0.1, "#6b7280", "Counter"),
          oval(room, 0.34, 0.68, 0.13, 0.11, "#ebe3d4", "Island")
        ];
      }
    },
    {
      name: "Hallway",
      floor: "#4a6476",
      wall: "#ba855d",
      accent: "#d56b78",
      obstacles(room) {
        return [
          rect(room, 0.08, 0.18, 0.18, 0.11, "#704214", "Cabinet"),
          capsule(room, 0.76, 0.26, 0.16, 0.11, "#704214", "Cabinet"),
          capsule(room, 0.08, 0.68, 0.18, 0.1, "#8d99ae", "Bench"),
          capsule(room, 0.72, 0.62, 0.2, 0.1, "#8d99ae", "Bench"),
          circle(room, 0.5, 0.22, 0.038, "#8d99ae", "Chair")
        ];
      }
    },
    {
      name: "Basement",
      floor: "#3f4955",
      wall: "#88705a",
      accent: "#9b7bcc",
      obstacles(room) {
        return [
          rect(room, 0.12, 0.18, 0.08, 0.08, "#92400e", "Boxes"),
          rect(room, 0.19, 0.24, 0.08, 0.08, "#78350f", "Boxes"),
          rect(room, 0.12, 0.3, 0.1, 0.07, "#a85518", "Boxes"),
          oval(room, 0.72, 0.18, 0.16, 0.12, "#1f2937", "Trunk"),
          rect(room, 0.72, 0.66, 0.08, 0.08, "#92400e", "Boxes"),
          rect(room, 0.79, 0.72, 0.08, 0.08, "#78350f", "Boxes"),
          rect(room, 0.84, 0.62, 0.08, 0.08, "#a85518", "Boxes"),
          circle(room, 0.32, 0.74, 0.045, "#6b7280", "Tools")
        ];
      }
    },
    {
      name: "Garage",
      floor: "#555c62",
      wall: "#bd875c",
      accent: "#d98a35",
      obstacles(room) {
        return [
          oval(room, 0.12, 0.34, 0.28, 0.22, "#64748b", "Car"),
          capsule(room, 0.08, 0.18, 0.22, 0.1, "#92400e", "Workbench"),
          capsule(room, 0.56, 0.72, 0.28, 0.1, "#92400e", "Workbench"),
          circle(room, 0.84, 0.27, 0.065, "#6b7280", "Tools"),
          rect(room, 0.69, 0.45, 0.08, 0.1, "#6b7280", "Tools")
        ];
      }
    },
    {
      name: "Bedroom",
      floor: "#59627f",
      wall: "#c8949d",
      accent: "#6594c9",
      obstacles(room) {
        return [
          capsule(room, 0.1, 0.18, 0.28, 0.2, "#b45309", "Bed"),
          rect(room, 0.66, 0.18, 0.17, 0.1, "#8b5e34", "Dresser"),
          oval(room, 0.2, 0.68, 0.14, 0.11, "#f472b6", "Toy Bin"),
          capsule(room, 0.74, 0.62, 0.14, 0.1, "#8b5e34", "Dresser"),
          circle(room, 0.58, 0.76, 0.045, "#8d99ae", "Chair")
        ];
      }
    },
    {
      name: "Dining Room",
      floor: "#5b4b3a",
      wall: "#bf8a52",
      accent: "#d7b85c",
      obstacles(room) {
        return [
          oval(room, 0.5, 0.34, 0.24, 0.28, "#7c2d12", "Table"),
          circle(room, 0.46, 0.42, 0.043, "#8d99ae", "Chair"),
          circle(room, 0.78, 0.42, 0.043, "#8d99ae", "Chair"),
          capsule(room, 0.1, 0.2, 0.18, 0.09, "#4b5563", "Cabinet"),
          capsule(room, 0.72, 0.2, 0.18, 0.09, "#4b5563", "Cabinet"),
          rect(room, 0.1, 0.72, 0.18, 0.09, "#4b5563", "Cabinet"),
          circle(room, 0.62, 0.66, 0.043, "#8d99ae", "Chair")
        ];
      }
    },
    {
      name: "Back Patio",
      floor: "#3f6f4e",
      wall: "#a47551",
      accent: "#6fae7f",
      obstacles(room) {
        return [
          circle(room, 0.18, 0.28, 0.07, "#166534", "Planter"),
          oval(room, 0.62, 0.62, 0.2, 0.12, "#a16207", "Patio Table"),
          circle(room, 0.82, 0.28, 0.06, "#7c2d12", "Grill"),
          circle(room, 0.24, 0.76, 0.07, "#166534", "Planter"),
          circle(room, 0.48, 0.24, 0.05, "#166534", "Planter")
        ];
      }
    }
  ];

  const upgrades = [
    {
      title: "Slippery Slides",
      visual: "slides",
      icon: "🩴",
      text: "Move faster.",
      apply() {
        player.speed += 16;
        player.slowResist = Math.min(0.3, player.slowResist + 0.06);
      }
    },
    {
      title: "Cookies Sauce",
      visual: "sauce",
      icon: "🍖",
      text: "Dad's shots hit harder.",
      apply() {
        player.damage += 0.25;
      }
    },
    {
      title: "RnB Rounds",
      visual: "rounds",
      icon: "🎵",
      text: "Fire more rounds.",
      apply() {
        player.bulletCount = Math.min(5, player.bulletCount + 1);
      }
    },
    {
      title: "Tennis Ball Bounce",
      visual: "ricochet",
      icon: "\u{1F501}",
      text: "Shots bounce off walls and furniture.",
      apply() {
        player.ricochet = Math.min(3, player.ricochet + 1);
      }
    },
    {
      title: "Paulpierce",
      visual: "pierce",
      icon: "\u{1F4A5}",
      text: "Shots pass through one more enemy.",
      apply() {
        player.pierce = Math.min(3, player.pierce + 1);
      }
    },
    {
      title: "Cybersecurity",
      visual: "shield",
      icon: "\u{1F6E1}\uFE0F",
      text: "Start each room with a blocking shield.",
      apply() {
        player.maxShield = Math.min(3, player.maxShield + 1);
        player.shield = player.maxShield;
        shieldFlash = 1;
      }
    },
    {
      title: "Star Shooter",
      visual: "star",
      icon: "⭐",
      text: "Fire faster.",
      apply() {
        player.fireDelay = Math.max(0.36, player.fireDelay * 0.88);
      }
    },
    {
      title: "New Button-up Shirt",
      visual: "shirt",
      icon: "👕",
      text: "Gain health.",
      apply() {
        player.maxHp += 1;
        player.hp = Math.min(player.maxHp, player.hp + 2);
      }
    },
    {
      title: "Doomer",
      visual: "doom",
      icon: "💀",
      text: "Upgrade the space bar.",
      apply() {
        player.specialRadius += 24;
        player.specialDamage += 4;
        player.doomGain += 0.05;
      }
    }
  ];

  const enemyInfo = {
    babycorn: "Basic chaser. Small, fast, and mostly here to get in Dad's way.",
    bubble: "Leaves bubble shields that slow Dad and absorb one shot before popping.",
    card: "Throws cards that ricochet off walls and furniture.",
    cat: "Basic house bruiser. Simple, direct, and annoying in groups.",
    rancheros: "Bulky enemy with lots of health. Slow, but hard to clear.",
    witch: "Casts Hex Circle, Broom Sweep, and Wicked Blessing. Only Doom interrupts her magic.",
    food: "Drops food. Enemies that eat it become buffed.",
    mime: "Summons extra Mr. Mimes if left alone.",
    mystery: "Opens like a present when defeated and spawns a random enemy.",
    popcorn: "Splits into smaller Babycorns when defeated.",
    soleil: "Basic runner with steady pressure.",
    sunmonkey: "Jumps instead of walking. Watch the landing marker.",
    tate: "Basic runner. Fast enough to punish standing still."
  };

  let width = 1;
  let height = 1;
  let dpr = 1;
  let state = "menu";
  let previousState = "menu";
  let lastTime = performance.now();
  let animationFrame = 0;
  let roomNumber = 1;
  let score = 0;
  let bestScore = readBestScore();
  let muted = false;
  let audioContext = null;
  let toastTimer = 0;
  let enemyId = 1;
  let roomClearTimer = 0;
  let screenShake = 0;
  let doomFlash = 0;
  let hurtFlash = 0;
  let shieldFlash = 0;
  let hitStop = 0;
  let doomDenyCooldown = 0;
  let doomReadyAnnounced = false;
  let lastHud = { score: null, room: null, hp: null, maxHp: null, doom: null, best: null };

  let room = null;
  let player = null;
  let bullets = [];
  let enemyProjectiles = [];
  let enemies = [];
  let tells = [];
  let hazards = [];
  let bubbleTrails = [];
  let foodItems = [];
  let particles = [];
  let floatingText = [];
  let selectedUpgrades = [];

  function rect(roomRef, rx, ry, rw, rh, color, label) {
    return {
      shape: "rect",
      x: roomRef.x + roomRef.w * rx,
      y: roomRef.y + roomRef.h * ry,
      w: roomRef.w * rw,
      h: roomRef.h * rh,
      color,
      label
    };
  }

  function oval(roomRef, rx, ry, rw, rh, color, label) {
    const obstacle = rect(roomRef, rx, ry, rw, rh, color, label);
    obstacle.shape = "ellipse";
    obstacle.cx = obstacle.x + obstacle.w / 2;
    obstacle.cy = obstacle.y + obstacle.h / 2;
    obstacle.rx = obstacle.w / 2;
    obstacle.ry = obstacle.h / 2;
    return obstacle;
  }

  function circle(roomRef, rx, ry, rr, color, label) {
    const radius = Math.min(roomRef.w, roomRef.h) * rr;
    const cx = roomRef.x + roomRef.w * rx;
    const cy = roomRef.y + roomRef.h * ry;
    return {
      shape: "ellipse",
      x: cx - radius,
      y: cy - radius,
      w: radius * 2,
      h: radius * 2,
      cx,
      cy,
      rx: radius,
      ry: radius,
      color,
      label
    };
  }

  function capsule(roomRef, rx, ry, rw, rh, color, label) {
    const obstacle = rect(roomRef, rx, ry, rw, rh, color, label);
    obstacle.shape = "capsule";
    return obstacle;
  }

  function loadImages() {
    portraits.forEach((portrait) => {
      const image = new Image();
      image.decoding = "async";
      image.onerror = () => showToast("Missing portrait: " + portrait.file);
      image.src = "assets/portraits/" + portrait.file;
      images.set(portrait.key, image);
    });
  }

  function resizeCanvas() {
    dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
    width = Math.max(320, window.innerWidth);
    height = Math.max(320, window.innerHeight);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!cursor.active) {
      cursor.x = width * 0.65;
      cursor.y = height * 0.5;
    }
    if (room) {
      room = makeRoom(roomNumber);
      if (player) resolveCircleRoom(player, true);
      enemies.forEach((enemy) => resolveCircleRoom(enemy, true));
    }
  }

  function makeRoom(index) {
    const theme = roomThemes[(index - 1) % roomThemes.length];
    const marginX = clamp(width * 0.06, 34, 92);
    const top = width < 740 ? 84 : 92;
    const bottom = width < 740 ? 36 : 54;
    const roomRef = {
      x: marginX,
      y: top,
      w: width - marginX * 2,
      h: height - top - bottom,
      theme,
      obstacles: []
    };
    roomRef.obstacles = theme.obstacles(roomRef);
    return roomRef;
  }

  function makePlayer() {
    return {
      x: width * 0.5,
      y: height * 0.55,
      vx: 0,
      vy: 0,
      r: 28,
      angle: -Math.PI / 2,
      hp: 5,
      maxHp: 5,
      speed: 158,
      slowResist: 0,
      damage: 1,
      bulletCount: 1,
      ricochet: 0,
      pierce: 0,
      fireDelay: 0.82,
      fireTimer: 0,
      doom: 0.25,
      doomGain: 1,
      specialRadius: 250,
      specialDamage: 18,
      maxShield: 0,
      shield: 0,
      invuln: 0,
      slowTimer: 0,
      assist: 0,
      assistCone: 0.7
    };
  }

  function startRun() {
    resumeAudio();
    blurActiveElement();
    state = "playing";
    setHudVisible(true);
    setTopActionsVisible(true);
    screen.classList.remove("upgrade-screen");
    screen.classList.remove("tutorial-screen");
    screen.classList.remove("gameover-screen");
    screen.classList.remove("menu-screen");
    screen.classList.remove("active");
    roomNumber = 1;
    score = 0;
    enemyId = 1;
    hitStop = 0;
    hurtFlash = 0;
    shieldFlash = 0;
    doomFlash = 0;
    doomDenyCooldown = 0;
    doomReadyAnnounced = false;
    player = makePlayer();
    beginRoom();
    showToast("Room 1: " + room.theme.name);
    playTone(180, 0.06, "sawtooth", 0.035);
    playTone(360, 0.08, "triangle", 0.03);
  }

  function beginRoom() {
    room = makeRoom(roomNumber);
    player.x = room.x + room.w * 0.5;
    player.y = room.y + room.h * 0.55;
    player.vx = 0;
    player.vy = 0;
    player.invuln = Math.max(player.invuln, 1.15);
    if (player.maxShield > 0) {
      player.shield = player.maxShield;
      shieldFlash = Math.max(shieldFlash, 0.6);
    }
    cursor.x = player.x + 220;
    cursor.y = player.y;
    cursor.active = true;
    bullets = [];
    enemyProjectiles = [];
    enemies = [];
    tells = [];
    hazards = [];
    bubbleTrails = [];
    foodItems = [];
    particles = [];
    floatingText = [];
    if (roomNumber > 1 && player.hp < player.maxHp) {
      player.hp = Math.min(player.maxHp, player.hp + 1);
      floatingText.push({ text: "+1 HEART", x: player.x, y: player.y - 76, vy: -34, life: 0.8, color: "#d65f5f" });
      hurtFlash = Math.max(hurtFlash, 0.18);
      playTone(420, 0.06, "triangle", 0.025);
      setTimeout(() => playTone(620, 0.06, "triangle", 0.02), 70);
    }
    if (player.maxShield > 0) {
      floatingText.push({ text: "SHIELD READY", x: player.x, y: player.y - 58, vy: -36, life: 0.8, color: "#6ec6ff" });
    }
    roomClearTimer = 0;
    spawnRoomEnemies();
    checkDoomReady();
    updateHud();
  }

  function spawnRoomEnemies() {
    if (roomNumber === 1) {
      spawnEnemy("babycorn", room.x + room.w * 0.23, room.y + room.h * 0.26, {});
      spawnEnemy("tate", room.x + room.w * 0.78, room.y + room.h * 0.68, {});
      return;
    }

    const count = getRoomEnemyCount(roomNumber);
    const primaryEdge = roomNumber % 4;
    const secondaryEdge = (primaryEdge + (roomNumber % 2 ? 1 : 3)) % 4;
    const problemLimit = getProblemEnemyLimit(roomNumber);
    let problemCount = 0;
    for (let i = 0; i < count; i += 1) {
      const key = chooseEnemyKey(problemCount >= problemLimit);
      if (isProblemEnemyKey(key)) problemCount += 1;
      const edge = roomNumber >= 5 && i % 4 === 3 ? secondaryEdge : primaryEdge;
      const point = randomSpawnPoint(edge);
      spawnEnemy(key, point.x, point.y, {});
    }
  }

  function getRoomEnemyCount(index) {
    const earlyRamp = Math.floor((index - 1) * 0.95);
    const lateRamp = Math.floor(Math.max(0, index - 8) * 0.32);
    return Math.min(2 + earlyRamp + lateRamp, 22);
  }

  function getProblemEnemyLimit(index) {
    if (index < 8) return 1;
    if (index < 12) return 2;
    return 3;
  }

  function isProblemEnemyKey(key) {
    return key === "bubble" || key === "witch" || key === "mime" || key === "mystery" || key === "sunmonkey";
  }

  function chooseEnemyKey(avoidProblemEnemy) {
    let available = Object.keys(enemyDefs).filter((key) => enemyDefs[key].unlock <= roomNumber);
    if (avoidProblemEnemy) {
      const safer = available.filter((key) => !isProblemEnemyKey(key));
      if (safer.length) available = safer;
    }
    let totalWeight = 0;
    available.forEach((key) => {
      totalWeight += enemyDefs[key].weight;
    });
    let roll = Math.random() * totalWeight;
    for (let i = 0; i < available.length; i += 1) {
      const key = available[i];
      roll -= enemyDefs[key].weight;
      if (roll <= 0) return key;
    }
    return available[0] || "babycorn";
  }

  function randomSpawnPoint(preferredEdge) {
    for (let i = 0; i < 120; i += 1) {
      const edge = preferredEdge === undefined ? Math.floor(Math.random() * 4) : preferredEdge;
      let x = random(room.x + 48, room.x + room.w - 48);
      let y = random(room.y + 48, room.y + room.h - 48);
      if (edge === 0) x = room.x + random(48, 120);
      if (edge === 1) x = room.x + room.w - random(48, 120);
      if (edge === 2) y = room.y + random(48, 120);
      if (edge === 3) y = room.y + room.h - random(48, 120);
      const tooClose = player && distance(x, y, player.x, player.y) < Math.min(room.w, room.h) * 0.42;
      if (!tooClose && !pointInsideAnyObstacle(x, y, 34)) return { x, y };
    }
    return {
      x: preferredEdge === 1 ? room.x + room.w - 84 : room.x + 84,
      y: preferredEdge === 3 ? room.y + room.h - 84 : room.y + 84
    };
  }

  function spawnEnemy(key, x, y, options) {
    const def = enemyDefs[key];
    const portrait = portraitByKey.get(key);
    const difficulty = getEnemyDifficulty(roomNumber);
    const scale = options.small ? 0.64 : 1;
    const enemy = {
      id: enemyId,
      key,
      portrait,
      x,
      y,
      vx: 0,
      vy: 0,
      r: def.radius * scale,
      hp: Math.max(1, Math.round(def.hp * difficulty * (options.small ? 0.42 : 1))),
      maxHp: Math.max(1, Math.round(def.hp * difficulty * (options.small ? 0.42 : 1))),
      speed: def.speed * (options.small ? 1.18 : 1),
      points: Math.round(def.points * (options.small ? 0.45 : 1)),
      color: portrait.color,
      role: def.role,
      alive: true,
      flash: 0,
      doomed: 0,
      buffTimer: options.buffed ? 6 : 0,
      contactTimer: 0,
      trailTimer: random(0.1, 0.35),
      foodTimer: random(1.5, 3.4),
      specialTimer: random(1.1, 2.4),
      windup: null,
      interrupted: 0,
      summoned: !!options.summoned,
      canSummon: options.canSummon !== false,
      jump: null,
      jumpCooldown: random(0.8, 1.7),
      wobble: Math.random() * TAU
    };
    enemyId += 1;
    enemies.push(enemy);
    burstParticles(enemy.x, enemy.y, 10, enemy.color, 0.75);
    return enemy;
  }

  function getEnemyDifficulty(index) {
    const early = Math.min(Math.max(0, index - 1), 5) * 0.08;
    const late = Math.max(0, index - 6) * 0.055;
    return 1 + early + late;
  }

  function update(dt) {
    if (state !== "playing") {
      updateParticles(dt);
      updateFloatingText(dt);
      return;
    }

    screenShake = Math.max(0, screenShake - dt * 22);
    doomFlash = Math.max(0, doomFlash - dt * 1.6);
    hurtFlash = Math.max(0, hurtFlash - dt * 2.4);
    shieldFlash = Math.max(0, shieldFlash - dt * 1.9);
    doomDenyCooldown = Math.max(0, doomDenyCooldown - dt);

    if (hitStop > 0) {
      hitStop = Math.max(0, hitStop - dt);
      updateParticles(dt);
      updateFloatingText(dt);
      updateHud();
      return;
    }

    updatePlayer(dt);
    updateEnemyAbilities(dt);
    updateEnemies(dt);
    updateTells(dt);
    updateHazards(dt);
    updateBubbleTrails(dt);
    updateFood(dt);
    updateBullets(dt);
    updateProjectiles(dt);
    resolveCombat();
    updateParticles(dt);
    updateFloatingText(dt);
    checkRoomClear(dt);
    updateHud();
  }

  function updatePlayer(dt) {
    const move = getMovementInput();
    const mag = Math.hypot(move.x, move.y);
    const mx = mag > 0 ? move.x / mag : 0;
    const my = mag > 0 ? move.y / mag : 0;

    player.slowTimer = Math.max(0, player.slowTimer - dt);
    player.invuln = Math.max(0, player.invuln - dt);
    player.fireTimer = Math.max(0, player.fireTimer - dt);
    player.angle = Math.atan2(cursor.y - player.y, cursor.x - player.x);

    let slowFactor = player.slowTimer > 0 ? 0.62 + player.slowResist : 1;
    bubbleTrails.forEach((trail) => {
      if (distance(player.x, player.y, trail.x, trail.y) < trail.r + player.r * 0.45) {
        slowFactor = Math.min(slowFactor, 0.55 + player.slowResist);
      }
    });
    hazards.forEach((hazard) => {
      if (hazard.kind === "curse" && distance(player.x, player.y, hazard.x, hazard.y) < hazard.r + player.r * 0.35) {
        slowFactor = Math.min(slowFactor, 0.58 + player.slowResist);
      }
    });

    const friction = Math.pow(0.0008, dt);
    const targetSpeed = player.speed * clamp(slowFactor, 0.42, 1.2);
    player.vx = player.vx * friction + mx * targetSpeed * (1 - friction);
    player.vy = player.vy * friction + my * targetSpeed * (1 - friction);
    player.x += player.vx * dt;
    player.y += player.vy * dt;
    resolveCircleRoom(player, true);

    if (player.fireTimer <= 0) firePlayer();
  }

  function getMovementInput() {
    let x = 0;
    let y = 0;
    if (keys.has("a") || keys.has("arrowleft")) x -= 1;
    if (keys.has("d") || keys.has("arrowright")) x += 1;
    if (keys.has("w") || keys.has("arrowup")) y -= 1;
    if (keys.has("s") || keys.has("arrowdown")) y += 1;
    return { x, y };
  }

  function firePlayer() {
    player.fireTimer = player.fireDelay;
    const assistedAngle = player.angle;
    const count = player.bulletCount;
    const spread = count <= 1 ? 0 : Math.min(0.56, 0.115 * (count - 1));
    for (let i = 0; i < count; i += 1) {
      const t = count === 1 ? 0.5 : i / (count - 1);
      const angle = assistedAngle + lerp(-spread, spread, t);
      const speed = 680;
      bullets.push({
        x: player.x + Math.cos(angle) * (player.r + 10),
        y: player.y + Math.sin(angle) * (player.r + 10),
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        r: 6,
        damage: player.damage,
        bounces: player.ricochet,
        pierce: player.pierce,
        hitIds: [],
        life: 0.9,
        color: i % 2 ? "#d8a63f" : "#d65f5f",
        dead: false
      });
    }
    addParticle(player.x + Math.cos(assistedAngle) * 36, player.y + Math.sin(assistedAngle) * 36, "#d8a63f", 0.18, 4, Math.cos(assistedAngle) * 120, Math.sin(assistedAngle) * 120);
    playTone(420 + Math.random() * 120, 0.03, "triangle", 0.022);
  }

  function getAssistedAngle(baseAngle) {
    let best = null;
    let bestScoreValue = Infinity;
    enemies.forEach((enemy) => {
      if (!enemy.alive) return;
      const angle = Math.atan2(enemy.y - player.y, enemy.x - player.x);
      const diff = angleDelta(baseAngle, angle);
      const dist = distance(player.x, player.y, enemy.x, enemy.y);
      if (Math.abs(diff) <= player.assistCone && dist < 520) {
        const scoreValue = dist + Math.abs(diff) * 260 + (enemy.doomed > 0 ? -80 : 0);
        if (scoreValue < bestScoreValue) {
          bestScoreValue = scoreValue;
          best = { diff };
        }
      }
    });
    if (!best) return baseAngle;
    return baseAngle + best.diff * player.assist;
  }

  function useSpecial() {
    if (state !== "playing") return;
    if (player.doom < 1) {
      cueDoomNotReady();
      return;
    }
    player.doom = 0;
    doomReadyAnnounced = false;
    doomFlash = 1;
    screenShake = Math.min(24, screenShake + 18);
    addHitStop(0.075);
    const radius = player.specialRadius;
    enemies.forEach((enemy) => {
      if (!enemy.alive) return;
      const dist = distance(player.x, player.y, enemy.x, enemy.y);
      if (dist < radius + enemy.r) {
        const force = (1 - dist / Math.max(1, radius)) * 460;
        const angle = Math.atan2(enemy.y - player.y, enemy.x - player.x);
        enemy.vx += Math.cos(angle) * force;
        enemy.vy += Math.sin(angle) * force;
        enemy.doomed = 5.2;
        damageEnemy(enemy, player.specialDamage, player.x, player.y, true);
      }
    });
    enemyProjectiles = enemyProjectiles.filter((projectile) => {
      const dist = distance(player.x, player.y, projectile.x, projectile.y);
      if (dist < radius + 80) {
        burstParticles(projectile.x, projectile.y, 4, projectile.color || "#d65f5f", 0.55);
        return false;
      }
      return true;
    });
    hazards = hazards.filter((hazard) => {
      if (hazard.damage && distance(player.x, player.y, hazard.x || player.x, hazard.y || player.y) < radius + 100) {
        return false;
      }
      return true;
    });
    burstParticles(player.x, player.y, 110, "#d65f5f", 2.3);
    burstParticles(player.x, player.y, 70, "#d8a63f", 1.8);
    floatingText.push({ text: "DOOM BUTTON", x: player.x, y: player.y - 58, vy: -60, life: 1, color: "#d65f5f" });
    playTone(88, 0.16, "sawtooth", 0.06);
    setTimeout(() => playTone(176, 0.12, "sawtooth", 0.045), 90);
  }

  function cueDoomNotReady() {
    if (doomDenyCooldown > 0) return;
    doomDenyCooldown = 0.45;
    screenShake = Math.min(8, screenShake + 4);
    floatingText.push({ text: "NOT READY", x: player.x, y: player.y - 52, vy: -32, life: 0.62, color: "#f4f0e8" });
    showToast("Doom Button is not ready");
    playTone(110, 0.06, "square", 0.025);
    setTimeout(() => playTone(82, 0.06, "square", 0.018), 70);
  }

  function checkDoomReady() {
    if (!player || player.doom < 1 || doomReadyAnnounced) return;
    doomReadyAnnounced = true;
    floatingText.push({ text: "DOOM READY", x: player.x, y: player.y - 64, vy: -40, life: 0.85, color: "#d8a63f" });
    showToast("Doom Button ready");
    playTone(330, 0.08, "triangle", 0.032);
    setTimeout(() => playTone(660, 0.08, "triangle", 0.026), 90);
  }

  function addHitStop(duration) {
    hitStop = Math.max(hitStop, duration);
  }

  function updateEnemyAbilities(dt) {
    enemies.forEach((enemy) => {
      if (!enemy.alive) return;
      enemy.wobble += dt * 4;
      enemy.flash = Math.max(0, enemy.flash - dt);
      enemy.doomed = Math.max(0, enemy.doomed - dt);
      enemy.buffTimer = Math.max(0, enemy.buffTimer - dt);
      enemy.interrupted = Math.max(0, enemy.interrupted - dt);

      if (enemy.windup) {
        enemy.windup.timer -= dt;
        if (enemy.windup.timer <= 0) {
          triggerEnemyWindup(enemy);
          enemy.windup = null;
        }
      }

      if (enemy.role === "bubble") updateBubbleMonster(enemy, dt);
      if (enemy.role === "card") updateCardShark(enemy, dt);
      if (enemy.role === "witch") updateWitch(enemy, dt);
      if (enemy.role === "food") updateFoodMonster(enemy, dt);
      if (enemy.role === "mime") updateMime(enemy, dt);
      if (enemy.role === "jumper") updateSunMonkey(enemy, dt);
    });
  }

  function updateBubbleMonster(enemy, dt) {
    enemy.trailTimer -= dt;
    if (enemy.trailTimer <= 0) {
      enemy.trailTimer = 0.25;
      bubbleTrails.push({ x: enemy.x, y: enemy.y, r: 32 + Math.random() * 8, life: 4.4, maxLife: 4.4, shield: 1 });
    }

    enemy.specialTimer -= dt;
    if (enemy.specialTimer <= 0 && !enemy.windup) {
      enemy.specialTimer = random(2.5, 3.8);
      enemy.windup = { type: "bubble", timer: 0.55, max: 0.55, angle: Math.atan2(player.y - enemy.y, player.x - enemy.x) };
    }
  }

  function updateCardShark(enemy, dt) {
    enemy.specialTimer -= dt;
    if (enemy.specialTimer <= 0 && !enemy.windup) {
      enemy.specialTimer = random(2.2, 3.1);
      enemy.windup = { type: "card", timer: 0.42, max: 0.42, angle: Math.atan2(player.y - enemy.y, player.x - enemy.x) };
    }
  }

  function updateWitch(enemy, dt) {
    enemy.specialTimer -= dt;
    if (enemy.specialTimer <= 0 && enemy.interrupted <= 0) {
      enemy.specialTimer = random(3.6, 5.2);
      castWitchSpell(enemy);
    }
  }

  function updateFoodMonster(enemy, dt) {
    enemy.foodTimer -= dt;
    if (enemy.foodTimer <= 0) {
      enemy.foodTimer = random(2.8, 4.2);
      foodItems.push({ x: enemy.x, y: enemy.y, r: 14, life: 10, maxLife: 10, pulse: Math.random() * TAU });
      burstParticles(enemy.x, enemy.y, 8, "#f97316", 0.45);
    }
  }

  function updateMime(enemy, dt) {
    if (!enemy.canSummon) return;
    enemy.specialTimer -= dt;
    const mimeCount = enemies.filter((item) => item.alive && item.key === "mime").length;
    if (enemy.specialTimer <= 0 && mimeCount < 7 + Math.floor(roomNumber / 4)) {
      enemy.specialTimer = random(4.2, 6.2);
      tells.push({ type: "mime", casterId: enemy.id, x: enemy.x, y: enemy.y, r: 46, timer: 0.9, max: 0.9 });
    }
  }

  function updateSunMonkey(enemy, dt) {
    if (!enemy.jump) {
      enemy.jumpCooldown -= dt;
      if (enemy.jumpCooldown <= 0) {
        const angle = Math.atan2(player.y - enemy.y, player.x - enemy.x) + random(-0.65, 0.65);
        const range = random(120, 230);
        const target = clampPointToRoom(player.x + Math.cos(angle) * range, player.y + Math.sin(angle) * range, enemy.r + 18);
        if (!pointInsideAnyObstacle(target.x, target.y, enemy.r + 10)) {
          enemy.jump = { state: "tell", timer: 0.72, max: 0.72, sx: enemy.x, sy: enemy.y, tx: target.x, ty: target.y };
        } else {
          enemy.jumpCooldown = 0.4;
        }
      }
      return;
    }

    enemy.jump.timer -= dt;
    if (enemy.jump.state === "tell" && enemy.jump.timer <= 0) {
      enemy.jump.state = "air";
      enemy.jump.timer = 0.34;
      enemy.jump.max = 0.34;
    } else if (enemy.jump.state === "air") {
      const t = 1 - enemy.jump.timer / enemy.jump.max;
      enemy.x = lerp(enemy.jump.sx, enemy.jump.tx, easeInOut(t));
      enemy.y = lerp(enemy.jump.sy, enemy.jump.ty, easeInOut(t));
      if (enemy.jump.timer <= 0) {
        enemy.x = enemy.jump.tx;
        enemy.y = enemy.jump.ty;
        if (distance(player.x, player.y, enemy.x, enemy.y) < enemy.r + player.r + 22) {
          hurtPlayer(1, Math.atan2(player.y - enemy.y, player.x - enemy.x));
          player.slowTimer = Math.max(player.slowTimer, 0.55);
        }
        screenShake = Math.min(16, screenShake + 8);
        burstParticles(enemy.x, enemy.y, 22, enemy.color, 0.9);
        enemy.jump = null;
        enemy.jumpCooldown = random(1.15, 2.2);
      }
    }
  }

  function triggerEnemyWindup(enemy) {
    if (!enemy.alive) return;
    if (enemy.windup.type === "bubble") {
      const angle = Math.atan2(player.y - enemy.y, player.x - enemy.x);
      enemyProjectiles.push({
        type: "bubble",
        x: enemy.x + Math.cos(angle) * (enemy.r + 12),
        y: enemy.y + Math.sin(angle) * (enemy.r + 12),
        vx: Math.cos(angle) * 125,
        vy: Math.sin(angle) * 125,
        r: 13,
        damage: 1,
        life: 5,
        color: "#6ec6ff",
        spin: 0
      });
      playTone(220, 0.07, "sine", 0.018);
    } else if (enemy.windup.type === "card") {
      const angle = enemy.windup.angle;
      enemyProjectiles.push({
        type: "card",
        x: enemy.x + Math.cos(angle) * (enemy.r + 14),
        y: enemy.y + Math.sin(angle) * (enemy.r + 14),
        vx: Math.cos(angle) * 295,
        vy: Math.sin(angle) * 295,
        r: 9,
        damage: 1,
        life: 6,
        bounces: 4,
        color: "#ff6b8a",
        spin: 0
      });
      playTone(360, 0.04, "square", 0.023);
    }
  }

  function castWitchSpell(enemy) {
    const roll = Math.random();
    if (roll < 0.38) {
      const count = 1 + Math.min(2, Math.floor(roomNumber / 5));
      for (let i = 0; i < count; i += 1) {
        const spread = random(0, TAU);
        const range = i === 0 ? 0 : random(60, 180);
        const target = clampPointToRoom(player.x + Math.cos(spread) * range, player.y + Math.sin(spread) * range, 58);
        tells.push({ type: "hex", casterId: enemy.id, x: target.x, y: target.y, r: 48, timer: 1.35, max: 1.35 });
      }
      floatingText.push({ text: "HEX", x: enemy.x, y: enemy.y - 48, vy: -38, life: 0.7, color: "#c084fc" });
    } else if (roll < 0.72) {
      const horizontal = Math.random() < 0.5;
      const line = horizontal
        ? { x: room.x, y: clamp(player.y, room.y + 70, room.y + room.h - 70) - 27, w: room.w, h: 54 }
        : { x: clamp(player.x, room.x + 70, room.x + room.w - 70) - 27, y: room.y, w: 54, h: room.h };
      tells.push({ type: "broom", casterId: enemy.id, horizontal, x: line.x, y: line.y, w: line.w, h: line.h, timer: 1.25, max: 1.25 });
      floatingText.push({ text: "SWEEP", x: enemy.x, y: enemy.y - 48, vy: -38, life: 0.7, color: "#c084fc" });
    } else {
      const target = findBlessingTarget(enemy);
      if (target) {
        tells.push({ type: "bless", casterId: enemy.id, targetId: target.id, x: enemy.x, y: enemy.y, r: 28, timer: 1.35, max: 1.35 });
        floatingText.push({ text: "BLESSING", x: enemy.x, y: enemy.y - 48, vy: -38, life: 0.7, color: "#c084fc" });
      } else {
        tells.push({ type: "hex", casterId: enemy.id, x: player.x, y: player.y, r: 54, timer: 1.35, max: 1.35 });
      }
    }
  }

  function findBlessingTarget(caster) {
    let target = null;
    let best = Infinity;
    enemies.forEach((enemy) => {
      if (!enemy.alive || enemy.id === caster.id || enemy.key === "witch" || enemy.buffTimer > 0) return;
      const dist = distance(caster.x, caster.y, enemy.x, enemy.y);
      if (dist < best) {
        best = dist;
        target = enemy;
      }
    });
    return target;
  }

  function updateEnemies(dt) {
    const aliveEnemies = enemies.filter((enemy) => enemy.alive);
    aliveEnemies.forEach((enemy) => {
      if (enemy.role !== "jumper" || !enemy.jump) {
        moveEnemy(enemy, dt, aliveEnemies);
      }
      enemy.contactTimer = Math.max(0, enemy.contactTimer - dt);
      resolveCircleRoom(enemy, true);
    });
  }

  function moveEnemy(enemy, dt, aliveEnemies) {
    if (enemy.role === "jumper") return;
    const dx = player.x - enemy.x;
    const dy = player.y - enemy.y;
    const dist = Math.max(1, Math.hypot(dx, dy));
    let nx = dx / dist;
    let ny = dy / dist;
    let speed = enemy.speed * (enemy.buffTimer > 0 ? 1.28 : 1);
    if (enemy.role === "witch" && dist < 260) speed *= -0.45;
    if (enemy.role === "card" && dist < 230) speed *= -0.28;

    let sepX = 0;
    let sepY = 0;
    aliveEnemies.forEach((other) => {
      if (other.id === enemy.id) return;
      const odx = enemy.x - other.x;
      const ody = enemy.y - other.y;
      const oDist = Math.max(1, Math.hypot(odx, ody));
      const minDist = enemy.r + other.r + 8;
      if (oDist < minDist) {
        sepX += (odx / oDist) * (minDist - oDist);
        sepY += (ody / oDist) * (minDist - oDist);
      }
    });

    const side = Math.sin(enemy.wobble) * 0.28;
    const ax = nx * speed + -ny * speed * side + sepX * 5;
    const ay = ny * speed + nx * speed * side + sepY * 5;
    const drag = Math.pow(0.028, dt);
    enemy.vx = enemy.vx * drag + ax * (1 - drag);
    enemy.vy = enemy.vy * drag + ay * (1 - drag);
    enemy.x += enemy.vx * dt;
    enemy.y += enemy.vy * dt;
  }

  function updateTells(dt) {
    tells = tells.filter((tell) => {
      tell.timer -= dt;
      if (tell.timer > 0) return true;
      triggerTell(tell);
      return false;
    });
  }

  function triggerTell(tell) {
    if (tell.type === "hex") {
      hazards.push({ kind: "hex", x: tell.x, y: tell.y, r: tell.r, life: 0.35, maxLife: 0.35, damage: 1, hit: false });
      hazards.push({ kind: "curse", x: tell.x, y: tell.y, r: tell.r * 0.8, life: 2.4, maxLife: 2.4, damage: 0 });
      burstParticles(tell.x, tell.y, 18, "#c084fc", 0.8);
      playTone(150, 0.08, "sawtooth", 0.028);
    } else if (tell.type === "broom") {
      hazards.push({ kind: "broom", x: tell.x, y: tell.y, w: tell.w, h: tell.h, life: 0.42, maxLife: 0.42, damage: 1, hit: false });
      playTone(130, 0.1, "sawtooth", 0.035);
    } else if (tell.type === "bless") {
      const caster = enemies.find((enemy) => enemy.id === tell.casterId && enemy.alive);
      const target = enemies.find((enemy) => enemy.id === tell.targetId && enemy.alive);
      if (caster && target && caster.interrupted <= 0) applyEnemyBuff(target, true);
    } else if (tell.type === "mime") {
      const caster = enemies.find((enemy) => enemy.id === tell.casterId && enemy.alive);
      if (caster) {
        for (let i = 0; i < 2; i += 1) {
          const angle = Math.random() * TAU;
          const point = clampPointToRoom(caster.x + Math.cos(angle) * 52, caster.y + Math.sin(angle) * 52, 34);
          spawnEnemy("mime", point.x, point.y, { summoned: true, canSummon: false });
        }
        burstParticles(caster.x, caster.y, 22, "#f4f0e8", 0.9);
      }
    }
  }

  function applyEnemyBuff(enemy, fromWitch) {
    enemy.buffTimer = Math.max(enemy.buffTimer, fromWitch ? 8 : 6);
    enemy.maxHp += fromWitch ? 2 : 1;
    enemy.hp = Math.min(enemy.maxHp, enemy.hp + (fromWitch ? 3 : 2));
    floatingText.push({ text: "BUFFED", x: enemy.x, y: enemy.y - enemy.r - 14, vy: -34, life: 0.8, color: fromWitch ? "#c084fc" : "#f97316" });
    burstParticles(enemy.x, enemy.y, 18, fromWitch ? "#c084fc" : "#f97316", 0.7);
  }

  function updateHazards(dt) {
    hazards = hazards.filter((hazard) => {
      hazard.life -= dt;
      if (hazard.damage && !hazard.hit && hazardHitsPlayer(hazard)) {
        hazard.hit = true;
        hurtPlayer(hazard.damage, Math.atan2(player.y - (hazard.y || player.y), player.x - (hazard.x || player.x)));
        if (hazard.kind === "hex") player.slowTimer = Math.max(player.slowTimer, 1.6);
      }
      return hazard.life > 0;
    });
  }

  function hazardHitsPlayer(hazard) {
    if (hazard.kind === "hex") {
      return distance(player.x, player.y, hazard.x, hazard.y) < hazard.r + player.r * 0.45;
    }
    if (hazard.kind === "broom") {
      return circleRectOverlap(player.x, player.y, player.r * 0.55, hazard);
    }
    return false;
  }

  function updateBubbleTrails(dt) {
    bubbleTrails = bubbleTrails.filter((trail) => {
      trail.life -= dt;
      return trail.life > 0;
    });
  }

  function updateFood(dt) {
    foodItems = foodItems.filter((food) => {
      food.life -= dt;
      food.pulse += dt * 5;
      let eaten = false;
      enemies.forEach((enemy) => {
        if (eaten || !enemy.alive || enemy.key === "food") return;
        if (distance(food.x, food.y, enemy.x, enemy.y) < food.r + enemy.r) {
          eaten = true;
          applyEnemyBuff(enemy, false);
        }
      });
      return food.life > 0 && !eaten;
    });
  }

  function updateBullets(dt) {
    bullets = bullets.filter((bullet) => {
      const prevX = bullet.x;
      const prevY = bullet.y;
      bullet.x += bullet.vx * dt;
      bullet.y += bullet.vy * dt;
      bullet.life -= dt;
      absorbBulletWithBubbleTrail(bullet);
      const hitWall = bullet.x - bullet.r < room.x || bullet.x + bullet.r > room.x + room.w || bullet.y - bullet.r < room.y || bullet.y + bullet.r > room.y + room.h;
      const hitObstacle = pointInsideAnyObstacle(bullet.x, bullet.y, bullet.r);
      const escapedRoom = !pointInRoom(bullet.x, bullet.y, 24);
      if (!bullet.dead && (hitWall || hitObstacle || escapedRoom)) {
        bouncePlayerBullet(bullet, prevX, prevY);
      }
      return bullet.life > 0 && !bullet.dead;
    });
  }

  function bouncePlayerBullet(bullet, prevX, prevY) {
    if (bullet.bounces <= 0) {
      bullet.dead = true;
      return;
    }

    let bounced = false;
    if (bullet.x - bullet.r < room.x || bullet.x + bullet.r > room.x + room.w) {
      bullet.vx *= -1;
      bullet.x = clamp(bullet.x, room.x + bullet.r, room.x + room.w - bullet.r);
      bounced = true;
    }
    if (bullet.y - bullet.r < room.y || bullet.y + bullet.r > room.y + room.h) {
      bullet.vy *= -1;
      bullet.y = clamp(bullet.y, room.y + bullet.r, room.y + room.h - bullet.r);
      bounced = true;
    }

    for (let i = 0; i < room.obstacles.length; i += 1) {
      const obstacle = room.obstacles[i];
      if (!circleObstacleOverlap(bullet.x, bullet.y, bullet.r, obstacle)) continue;
      bounceBulletOffObstacle(bullet, obstacle, prevX, prevY);
      bounced = true;
      break;
    }

    if (!bounced) {
      bullet.dead = true;
      return;
    }

    bullet.bounces -= 1;
    bullet.life = Math.max(bullet.life, 0.32);
    burstParticles(bullet.x, bullet.y, 7, bullet.color, 0.35);
    playTone(560, 0.025, "triangle", 0.016);
  }

  function bounceBulletOffObstacle(bullet, obstacle, prevX, prevY) {
    if (obstacle.shape === "rect") {
      const wasLeft = prevX <= obstacle.x;
      const wasRight = prevX >= obstacle.x + obstacle.w;
      const wasAbove = prevY <= obstacle.y;
      const wasBelow = prevY >= obstacle.y + obstacle.h;
      if (wasLeft || wasRight) bullet.vx *= -1;
      if (wasAbove || wasBelow) bullet.vy *= -1;
      if (!wasLeft && !wasRight && !wasAbove && !wasBelow) {
        if (Math.abs(bullet.vx) > Math.abs(bullet.vy)) bullet.vx *= -1;
        else bullet.vy *= -1;
      }
    } else {
      const normal = obstacleNormalAt(bullet.x, bullet.y, obstacle);
      const dot = bullet.vx * normal.x + bullet.vy * normal.y;
      bullet.vx -= 2 * dot * normal.x;
      bullet.vy -= 2 * dot * normal.y;
    }
    bullet.x = prevX;
    bullet.y = prevY;
  }

  function obstacleNormalAt(x, y, obstacle) {
    if (obstacle.shape === "ellipse") {
      let nx = (x - obstacle.cx) / (obstacle.rx * obstacle.rx);
      let ny = (y - obstacle.cy) / (obstacle.ry * obstacle.ry);
      const len = Math.hypot(nx, ny) || 1;
      return { x: nx / len, y: ny / len };
    }
    if (obstacle.shape === "capsule") {
      const capsuleInfo = getCapsuleInfo(obstacle);
      const nearest = nearestPointOnSegment(x, y, capsuleInfo.ax, capsuleInfo.ay, capsuleInfo.bx, capsuleInfo.by);
      let nx = x - nearest.x;
      let ny = y - nearest.y;
      const len = Math.hypot(nx, ny) || 1;
      return { x: nx / len, y: ny / len };
    }
    return { x: 1, y: 0 };
  }

  function absorbBulletWithBubbleTrail(bullet) {
    if (bullet.dead) return;
    for (let i = 0; i < bubbleTrails.length; i += 1) {
      const trail = bubbleTrails[i];
      if (trail.life <= 0 || !trail.shield) continue;
      if (distance(bullet.x, bullet.y, trail.x, trail.y) < bullet.r + trail.r * 0.82) {
        bullet.dead = true;
        trail.shield = 0;
        trail.life = Math.min(trail.life, 0.16);
        burstParticles(bullet.x, bullet.y, 12, "#6ec6ff", 0.55);
        playTone(280, 0.035, "sine", 0.014);
        return;
      }
    }
  }

  function updateProjectiles(dt) {
    enemyProjectiles = enemyProjectiles.filter((projectile) => {
      const prevX = projectile.x;
      const prevY = projectile.y;
      projectile.x += projectile.vx * dt;
      projectile.y += projectile.vy * dt;
      projectile.life -= dt;
      projectile.spin += dt * (projectile.type === "card" ? 15 : 4);

      if (projectile.type === "card") {
        bounceCard(projectile, prevX, prevY);
      } else if (!pointInRoom(projectile.x, projectile.y, -12) || pointInsideAnyObstacle(projectile.x, projectile.y, projectile.r)) {
        burstParticles(projectile.x, projectile.y, 5, projectile.color, 0.45);
        return false;
      }

      if (player.invuln <= 0 && distance(player.x, player.y, projectile.x, projectile.y) < player.r * 0.72 + projectile.r) {
        hurtPlayer(projectile.damage, Math.atan2(player.y - projectile.y, player.x - projectile.x));
        if (projectile.type === "bubble") player.slowTimer = Math.max(player.slowTimer, 2.1);
        burstParticles(projectile.x, projectile.y, 10, projectile.color, 0.75);
        return false;
      }

      return projectile.life > 0 && projectile.bounces >= 0;
    });
  }

  function bounceCard(projectile, prevX, prevY) {
    let bounced = false;
    if (projectile.x - projectile.r < room.x || projectile.x + projectile.r > room.x + room.w) {
      projectile.vx *= -1;
      projectile.x = clamp(projectile.x, room.x + projectile.r, room.x + room.w - projectile.r);
      bounced = true;
    }
    if (projectile.y - projectile.r < room.y || projectile.y + projectile.r > room.y + room.h) {
      projectile.vy *= -1;
      projectile.y = clamp(projectile.y, room.y + projectile.r, room.y + room.h - projectile.r);
      bounced = true;
    }
    room.obstacles.forEach((obstacle) => {
      if (!circleObstacleOverlap(projectile.x, projectile.y, projectile.r, obstacle)) return;
      bounceBulletOffObstacle(projectile, obstacle, prevX, prevY);
      bounced = true;
    });
    if (bounced) {
      projectile.bounces -= 1;
      burstParticles(projectile.x, projectile.y, 5, projectile.color, 0.35);
      playTone(520, 0.025, "square", 0.015);
    }
  }

  function resolveCombat() {
    bullets.forEach((bullet) => {
      if (bullet.dead) return;
      enemies.forEach((enemy) => {
        if (!enemy.alive || bullet.dead || bullet.hitIds.includes(enemy.id)) return;
        if (distance(bullet.x, bullet.y, enemy.x, enemy.y) < bullet.r + enemy.r) {
          bullet.hitIds.push(enemy.id);
          damageEnemy(enemy, bullet.damage, bullet.x, bullet.y, false);
          if (bullet.pierce > 0) {
            bullet.pierce -= 1;
            bullet.life = Math.max(bullet.life, 0.16);
            burstParticles(bullet.x, bullet.y, 4, bullet.color, 0.26);
          } else {
            bullet.dead = true;
          }
        }
      });
    });
    bullets = bullets.filter((bullet) => !bullet.dead);

    enemies.forEach((enemy) => {
      if (!enemy.alive || player.invuln > 0 || enemy.role === "jumper" && enemy.jump && enemy.jump.state === "air") return;
      if (distance(player.x, player.y, enemy.x, enemy.y) < player.r * 0.7 + enemy.r && enemy.contactTimer <= 0) {
        enemy.contactTimer = 0.6;
        const angle = Math.atan2(player.y - enemy.y, player.x - enemy.x);
        enemy.vx -= Math.cos(angle) * 180;
        enemy.vy -= Math.sin(angle) * 180;
        hurtPlayer(enemy.buffTimer > 0 ? 2 : 1, angle);
      }
    });

    enemies = enemies.filter((enemy) => enemy.alive);
  }

  function damageEnemy(enemy, amount, x, y, fromSpecial) {
    const damage = amount * (enemy.doomed > 0 && !fromSpecial ? 1.35 : 1);
    enemy.hp -= damage;
    enemy.flash = 0.14;
    if (enemy.key === "witch" && fromSpecial) interruptWitch(enemy);
    burstParticles(x, y, enemy.doomed > 0 ? 8 : 5, enemy.doomed > 0 ? "#d65f5f" : enemy.color, 0.55);
    if (enemy.hp <= 0) killEnemy(enemy);
  }

  function interruptWitch(enemy) {
    enemy.interrupted = 0.8;
    tells = tells.filter((tell) => tell.casterId !== enemy.id || tell.type === "hex" && tell.timer < 0.2);
    floatingText.push({ text: "CANCEL", x: enemy.x, y: enemy.y - enemy.r - 18, vy: -38, life: 0.65, color: "#f4f0e8" });
  }

  function killEnemy(enemy) {
    if (!enemy.alive) return;
    enemy.alive = false;
    score += enemy.points;
    player.doom = clamp(player.doom + 0.09 * player.doomGain, 0, 1);
    checkDoomReady();
    addHitStop(enemy.key === "rancheros" ? 0.045 : 0.032);
    screenShake = Math.min(16, screenShake + (enemy.key === "rancheros" ? 7 : 4));
    burstParticles(enemy.x, enemy.y, enemy.key === "rancheros" ? 34 : 22, enemy.color, enemy.doomed > 0 ? 1.5 : 1);
    floatingText.push({ text: "+" + enemy.points, x: enemy.x, y: enemy.y - enemy.r, vy: -44, life: 0.75, color: enemy.color });
    playTone(180 + Math.random() * 120, 0.055, "sawtooth", 0.025);

    if (enemy.key === "popcorn") splitPopcorn(enemy);
    if (enemy.key === "mystery") openMysteryBox(enemy);
  }

  function splitPopcorn(enemy) {
    const count = 3 + Math.min(2, Math.floor(roomNumber / 6));
    for (let i = 0; i < count; i += 1) {
      const angle = i * TAU / count + Math.random() * 0.4;
      const point = clampPointToRoom(enemy.x + Math.cos(angle) * 44, enemy.y + Math.sin(angle) * 44, 26);
      const baby = spawnEnemy("babycorn", point.x, point.y, { small: true });
      baby.vx = Math.cos(angle) * 180;
      baby.vy = Math.sin(angle) * 180;
    }
  }

  function openMysteryBox(enemy) {
    const keysForBox = Object.keys(enemyDefs).filter((key) => key !== "mystery" && enemyDefs[key].unlock <= roomNumber);
    const key = keysForBox[Math.floor(Math.random() * keysForBox.length)] || "babycorn";
    const spawned = spawnEnemy(key, enemy.x, enemy.y, { buffed: Math.random() < 0.28 });
    spawned.vx = random(-120, 120);
    spawned.vy = random(-120, 120);
    floatingText.push({ text: "SURPRISE", x: enemy.x, y: enemy.y - 46, vy: -34, life: 0.8, color: "#fb7185" });
  }

  function hurtPlayer(amount, angle) {
    if (player.invuln > 0 || state !== "playing") return;
    if (player.shield > 0) {
      blockHitWithShield(angle);
      return;
    }
    player.hp -= amount;
    player.invuln = 1.0;
    player.vx += Math.cos(angle) * 280;
    player.vy += Math.sin(angle) * 280;
    screenShake = Math.min(20, screenShake + 12);
    hurtFlash = 1;
    addHitStop(0.055);
    burstParticles(player.x, player.y, 28, "#d65f5f", 1.1);
    playTone(95, 0.12, "sawtooth", 0.05);
    if (player.hp <= 0) endRun();
  }

  function blockHitWithShield(angle) {
    player.shield -= 1;
    player.invuln = 0.72;
    player.vx += Math.cos(angle) * 210;
    player.vy += Math.sin(angle) * 210;
    shieldFlash = 1;
    screenShake = Math.min(14, screenShake + 8);
    addHitStop(0.045);
    burstParticles(player.x, player.y, 36, "#6ec6ff", 1.15);
    floatingText.push({ text: "SHIELD", x: player.x, y: player.y - 54, vy: -38, life: 0.7, color: "#6ec6ff" });
    playTone(260, 0.08, "sine", 0.04);
    setTimeout(() => playTone(520, 0.07, "triangle", 0.026), 70);
  }

  function checkRoomClear(dt) {
    if (state !== "playing") return;
    if (enemies.length > 0) {
      roomClearTimer = 0;
      return;
    }
    roomClearTimer += dt;
    if (roomClearTimer > 0.75) showUpgradeScreen();
  }

  function showUpgradeScreen() {
    state = "upgrading";
    setHudVisible(false);
    setTopActionsVisible(true);
    score += roomNumber * 75;
    player.doom = clamp(player.doom + 0.2, 0, 1);
    checkDoomReady();
    selectedUpgrades = chooseUpgrades(3);
    renderUpgradeScreen();
    updateHud();
  }

  function renderUpgradeScreen() {
    screenTitle.textContent = room.theme.name + " cleared";
    screenBody.textContent = "";
    panelActions.textContent = "";
    panelActions.className = "panel-actions";
    screen.classList.remove("menu-screen");
    screen.classList.remove("tutorial-screen");
    screen.classList.remove("gameover-screen");
    screen.classList.add("upgrade-screen");

    const grid = document.createElement("div");
    grid.className = "upgrade-grid";
    selectedUpgrades.forEach((upgrade, index) => {
      const button = document.createElement("button");
      button.className = "upgrade-button";
      button.type = "button";
      button.dataset.key = String(index + 1);
      button.innerHTML =
        "<div class=\"upgrade-visual emoji\" data-icon=\"" + escapeHtml(upgrade.icon) + "\"></div>" +
        "<strong>" + escapeHtml(upgrade.title) + "</strong>" +
        "<span>" + escapeHtml(upgrade.text) + "</span>";
      button.addEventListener("click", () => selectUpgrade(index));
      grid.appendChild(button);
    });
    panelActions.appendChild(grid);
    screen.classList.add("active");
  }

  function chooseUpgrades(count) {
    const pool = upgrades.slice();
    const chosen = [];
    while (chosen.length < count && pool.length) {
      const index = Math.floor(Math.random() * pool.length);
      chosen.push(pool.splice(index, 1)[0]);
    }
    return chosen;
  }

  function selectUpgrade(index) {
    const upgrade = selectedUpgrades[index];
    if (!upgrade || state !== "upgrading") return;
    upgrade.apply();
    roomNumber += 1;
    state = "playing";
    setHudVisible(true);
    setTopActionsVisible(true);
    screen.classList.remove("upgrade-screen");
    screen.classList.remove("active");
    beginRoom();
    showToast("Room " + roomNumber + ": " + room.theme.name);
    playTone(520, 0.07, "triangle", 0.035);
  }

  function endRun() {
    state = "gameover";
    setHudVisible(false);
    setTopActionsVisible(false);
    screen.classList.remove("upgrade-screen");
    screen.classList.remove("tutorial-screen");
    screen.classList.remove("menu-screen");
    screen.classList.add("gameover-screen");
    bestScore = Math.max(bestScore, score);
    writeBestScore(bestScore);
    updateHud();
    screenTitle.textContent = "Doomed in Room " + roomNumber;
    screenBody.textContent = "Final score: " + score + ".";
    panelActions.textContent = "";
    panelActions.className = "panel-actions menu-actions";
    panelActions.appendChild(makeActionButton("Restart", startRun, false));
    panelActions.appendChild(makeActionButton("Main Menu", showMenu, true));
    screen.classList.add("active");
  }

  function showMenu() {
    state = "menu";
    setHudVisible(false);
    setTopActionsVisible(false);
    room = null;
    player = null;
    bullets = [];
    enemyProjectiles = [];
    enemies = [];
    tells = [];
    hazards = [];
    bubbleTrails = [];
    foodItems = [];
    screen.classList.remove("upgrade-screen");
    screen.classList.remove("tutorial-screen");
    screen.classList.remove("gameover-screen");
    screen.classList.add("menu-screen");
    screenTitle.innerHTML = "<img class=\"menu-logo\" src=\"assets/ui/dooming-dad-logo.png\" alt=\"Dooming Dad\">";
    screenBody.textContent = "";
    panelActions.textContent = "";
    panelActions.className = "panel-actions main-menu-actions";
    panelActions.appendChild(makeMenuButton("Play", startRun));
    panelActions.appendChild(makeMenuButton("Tutorial", showTutorialScreen));
    panelActions.appendChild(makeMenuButton("Family Album", showEnemyInfo));
    screen.classList.add("active");
  }

  function showTutorialScreen() {
    state = "menu";
    setHudVisible(false);
    setTopActionsVisible(false);
    screen.classList.remove("upgrade-screen");
    screen.classList.add("tutorial-screen");
    screen.classList.remove("gameover-screen");
    screen.classList.remove("menu-screen");
    screenTitle.textContent = "How To Play";
    screenBody.textContent = "See how far you can last against waves of Schwartzes. Press WASD to move around. Use your cursor to aim at enemies. Press Space to use your special Doom ability.";
    panelActions.textContent = "";
    panelActions.className = "panel-actions menu-actions";
    panelActions.appendChild(makeActionButton("Back", showMenu, true));
    screen.classList.add("active");
  }

  function showEnemyInfo() {
    state = "menu";
    setHudVisible(false);
    setTopActionsVisible(false);
    screen.classList.remove("upgrade-screen");
    screen.classList.remove("tutorial-screen");
    screen.classList.remove("gameover-screen");
    screen.classList.remove("menu-screen");
    screenTitle.textContent = "Family Album";
    screenBody.textContent = "";
    panelActions.textContent = "";
    panelActions.className = "panel-actions";

    const grid = document.createElement("div");
    grid.className = "enemy-info-grid";
    portraits
      .filter((portrait) => portrait.key !== "paul")
      .forEach((portrait) => {
        const card = document.createElement("article");
        card.className = "enemy-info-card";
        card.innerHTML =
          "<img src=\"assets/portraits/" + escapeHtml(portrait.file) + "\" alt=\"\">" +
          "<strong>" + escapeHtml(portrait.name) + "</strong>" +
          "<span>" + escapeHtml(enemyInfo[portrait.key] || "Basic enemy.") + "</span>";
        grid.appendChild(card);
      });

    const actions = document.createElement("div");
    actions.className = "panel-actions menu-actions";
    actions.appendChild(makeActionButton("Back", showMenu, true));

    panelActions.appendChild(grid);
    panelActions.appendChild(actions);
    screen.classList.add("active");
  }

  function makeActionButton(label, action, secondary) {
    const button = document.createElement("button");
    button.className = "primary-action" + (secondary ? " secondary" : "");
    button.type = "button";
    button.textContent = label;
    button.addEventListener("click", action);
    return button;
  }

  function makeMenuButton(label, action) {
    const button = document.createElement("button");
    button.className = "menu-button";
    button.type = "button";
    button.textContent = label;
    button.addEventListener("click", action);
    return button;
  }

  function togglePause() {
    if (state === "playing" || state === "upgrading") {
      previousState = state;
      state = "paused";
      screenShake = 0;
      setTopActionsVisible(false);
      screen.classList.remove("upgrade-screen");
      screen.classList.remove("tutorial-screen");
      screen.classList.remove("gameover-screen");
      screen.classList.remove("menu-screen");
      screenTitle.textContent = "Menu";
      screenBody.textContent = "";
      panelActions.textContent = "";
      panelActions.className = "panel-actions menu-actions";
      panelActions.appendChild(makeActionButton("Resume", togglePause, false));
      panelActions.appendChild(makeActionButton(soundMenuLabel(), toggleSound, true));
      panelActions.appendChild(makeActionButton("Leave", showMenu, true));
      screen.classList.add("active");
    } else if (state === "paused") {
      state = previousState;
      setTopActionsVisible(state === "playing" || state === "upgrading");
      if (state === "upgrading") {
        renderUpgradeScreen();
      } else {
        screen.classList.remove("active");
      }
      lastTime = performance.now();
    }
  }

  function render() {
    const canShake = state === "playing" && screenShake > 0;
    const shakeX = canShake ? random(-screenShake, screenShake) : 0;
    const shakeY = canShake ? random(-screenShake, screenShake) : 0;
    ctx.save();
    ctx.clearRect(0, 0, width, height);
    ctx.translate(shakeX, shakeY);
    drawBackdrop();
    if (room) {
      drawRoom();
      drawBubbleTrails();
      drawFood();
      drawTells();
      drawHazards();
      drawBullets();
      drawProjectiles();
      drawEnemies();
      drawAimGuide();
      drawPlayer();
      drawParticles();
      drawFloatingText();
      drawDoomOverlay();
      drawDamageOverlays();
    } else {
      drawTitleBackdrop();
    }
    drawVignette();
    ctx.restore();
  }

  function drawBackdrop() {
    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, "#0e1315");
    gradient.addColorStop(0.58, "#151a1d");
    gradient.addColorStop(1, "#1d1713");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    ctx.save();
    ctx.globalAlpha = 0.07;
    ctx.strokeStyle = "#f4f0e8";
    ctx.lineWidth = 1;
    const spacing = 96;
    const offset = (animationFrame * 0.08) % spacing;
    for (let x = -offset; x < width; x += spacing) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + height * 0.18, height);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawTitleBackdrop() {
    ctx.save();
    const marginX = clamp(width * 0.08, 42, 132);
    const top = clamp(height * 0.16, 74, 132);
    const stageW = width - marginX * 2;
    const stageH = Math.max(260, height - top - clamp(height * 0.11, 44, 96));
    const stageX = marginX;
    const stageY = top;
    const floorY = stageY + stageH * 0.42;

    ctx.shadowColor = "rgba(0, 0, 0, 0.46)";
    ctx.shadowBlur = 32;
    ctx.shadowOffsetY = 18;
    ctx.fillStyle = "#1a2022";
    roundRect(ctx, stageX, stageY, stageW, stageH, 14);
    ctx.fill();
    ctx.shadowColor = "transparent";

    ctx.fillStyle = "#25221d";
    roundRect(ctx, stageX + 10, floorY, stageW - 20, stageH - (floorY - stageY) - 10, 10);
    ctx.fill();

    ctx.globalAlpha = 0.18;
    ctx.strokeStyle = "#f4f0e8";
    ctx.lineWidth = 1;
    for (let y = floorY + 26; y < stageY + stageH - 18; y += 34) {
      ctx.beginPath();
      ctx.moveTo(stageX + 18, y);
      ctx.lineTo(stageX + stageW - 18, y + Math.sin(y * 0.02) * 3);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    ctx.strokeStyle = "rgba(216, 166, 63, 0.55)";
    ctx.lineWidth = 3;
    roundRect(ctx, stageX + 10, stageY + 10, stageW - 20, stageH - 20, 10);
    ctx.stroke();

    const cast = [
      { key: "paul", x: 0.52, y: 0.58, r: 50, color: "#d8a63f", sway: 0 },
      { key: "babycorn", x: 0.25, y: 0.65, r: 32, color: "#68a691", sway: 1.1 },
      { key: "tate", x: 0.74, y: 0.66, r: 33, color: "#9b7bcc", sway: 2.2 },
      { key: "card", x: 0.35, y: 0.5, r: 27, color: "#d56b78", sway: 3.1 },
      { key: "sunmonkey", x: 0.64, y: 0.49, r: 28, color: "#d7b85c", sway: 4.3 }
    ];

    cast.forEach((actor) => {
      const x = stageX + stageW * actor.x;
      const y = stageY + stageH * actor.y + Math.sin(animationFrame * 0.025 + actor.sway) * 4;
      ctx.save();
      ctx.globalAlpha = 0.22;
      ctx.fillStyle = "#000000";
      ctx.beginPath();
      ctx.ellipse(x, y + actor.r * 0.92, actor.r * 0.72, actor.r * 0.22, 0, 0, TAU);
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.sin(animationFrame * 0.016 + actor.sway) * 0.045);
      drawPortraitSticker(images.get(actor.key), 0, 0, actor.r, actor.color, 5);
      ctx.restore();
    });
    ctx.restore();
  }

  function drawRoom() {
    ctx.save();
    drawRoomShell();
    drawFloorDetails();
    drawWindows();
    drawRoomRug();

    room.obstacles.forEach((obstacle) => {
      drawFurniture(obstacle);
    });
    ctx.restore();
  }

  function drawRoomShell() {
    ctx.save();
    ctx.shadowColor = "rgba(0, 0, 0, 0.45)";
    ctx.shadowBlur = 26;
    ctx.shadowOffsetY = 16;
    ctx.fillStyle = shade(room.theme.wall, -24);
    roundRect(ctx, room.x - 26, room.y - 26, room.w + 52, room.h + 52, 14);
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.fillStyle = shade(room.theme.wall, 5);
    roundRect(ctx, room.x - 16, room.y - 16, room.w + 32, room.h + 32, 12);
    ctx.fill();
    ctx.strokeStyle = "rgba(0, 0, 0, 0.18)";
    ctx.lineWidth = 14;
    roundRect(ctx, room.x - 8, room.y - 8, room.w + 16, room.h + 16, 10);
    ctx.stroke();
    ctx.fillStyle = room.theme.floor;
    roundRect(ctx, room.x, room.y, room.w, room.h, 8);
    ctx.fill();
    ctx.strokeStyle = "rgba(244, 240, 232, 0.22)";
    ctx.lineWidth = 2;
    roundRect(ctx, room.x + 6, room.y + 6, room.w - 12, room.h - 12, 8);
    ctx.stroke();
    ctx.strokeStyle = shade(room.theme.wall, -28);
    ctx.lineWidth = 7;
    roundRect(ctx, room.x - 6, room.y - 6, room.w + 12, room.h + 12, 10);
    ctx.stroke();
    ctx.restore();
  }

  function drawFloorDetails() {
    ctx.save();
    ctx.beginPath();
    roundRect(ctx, room.x + 2, room.y + 2, room.w - 4, room.h - 4, 8);
    ctx.clip();

    if (room.theme.name === "Kitchen") {
      const tile = 42;
      for (let y = room.y; y < room.y + room.h; y += tile) {
        for (let x = room.x; x < room.x + room.w; x += tile) {
          ctx.fillStyle = ((Math.floor((x - room.x) / tile) + Math.floor((y - room.y) / tile)) % 2) ? "rgba(244,240,232,0.06)" : "rgba(0,0,0,0.045)";
          ctx.fillRect(x, y, tile, tile);
        }
      }
    } else if (room.theme.name === "Garage" || room.theme.name === "Basement") {
      ctx.globalAlpha = 0.09;
      ctx.strokeStyle = "#f4f0e8";
      ctx.lineWidth = 1;
      const grid = 58;
      for (let x = room.x; x < room.x + room.w; x += grid) {
        ctx.beginPath();
        ctx.moveTo(x, room.y);
        ctx.lineTo(x, room.y + room.h);
        ctx.stroke();
      }
      for (let y = room.y; y < room.y + room.h; y += grid) {
        ctx.beginPath();
        ctx.moveTo(room.x, y);
        ctx.lineTo(room.x + room.w, y);
        ctx.stroke();
      }
    } else {
      ctx.globalAlpha = 0.11;
      ctx.strokeStyle = "#f4f0e8";
      ctx.lineWidth = 1.5;
      const plank = 46;
      for (let y = room.y + 12; y < room.y + room.h; y += plank) {
        ctx.beginPath();
        ctx.moveTo(room.x, y);
        ctx.lineTo(room.x + room.w, y + Math.sin(y * 0.03) * 4);
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  function drawWindows() {
    ctx.save();
    ctx.fillStyle = "rgba(111, 157, 184, 0.28)";
    ctx.strokeStyle = "rgba(244, 240, 232, 0.52)";
    ctx.lineWidth = 2;
    const windowW = Math.min(96, room.w * 0.16);
    const y = room.y - 18;
    const positions = [room.x + room.w * 0.19, room.x + room.w * 0.74];
    positions.forEach((x) => {
      roundRect(ctx, x - windowW / 2, y, windowW, 18, 5);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x, y + 2);
      ctx.lineTo(x, y + 16);
      ctx.stroke();
    });
    ctx.restore();
  }

  function drawRoomRug() {
    if (room.theme.name === "Kitchen" || room.theme.name === "Garage" || room.theme.name === "Basement" || room.theme.name === "Dining Room" || room.theme.name === "Back Patio") return;
    ctx.save();
    ctx.globalAlpha = 0.62;
    ctx.fillStyle = room.theme.accent;

    if (room.theme.name === "Hallway") {
      const rugW = room.w * 0.14;
      const rugH = room.h * 0.64;
      const rugX = room.x + room.w * 0.5 - rugW / 2;
      const rugY = room.y + room.h * 0.18;
      roundRect(ctx, rugX, rugY, rugW, rugH, 999);
      ctx.fill();
      ctx.globalAlpha = 0.2;
      ctx.fillStyle = "#f4f0e8";
      roundRect(ctx, rugX + 8, rugY + 14, rugW - 16, rugH - 28, 999);
      ctx.fill();
    } else {
      const rug = room.theme.name === "Living Room"
        ? { x: 0.38, y: 0.66, w: 0.28, h: 0.18 }
        : { x: 0.57, y: 0.58, w: 0.24, h: 0.18 };
      const cx = room.x + room.w * rug.x;
      const cy = room.y + room.h * rug.y;
      const rx = room.w * rug.w / 2;
      const ry = room.h * rug.h / 2;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = 0.2;
      ctx.fillStyle = "#f4f0e8";
      ctx.beginPath();
      ctx.ellipse(cx, cy, Math.max(1, rx - 12), Math.max(1, ry - 12), 0, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawFurniture(obstacle) {
    ctx.save();
    ctx.shadowColor = "rgba(0, 0, 0, 0.28)";
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 7;

    const label = obstacle.label;
    if (label === "Couch") drawCouch(obstacle);
    else if (label === "Bed") drawBed(obstacle);
    else if (label === "Table" || label === "Patio Table") drawTable(obstacle);
    else if (label === "TV") drawTv(obstacle);
    else if (label === "Car") drawCar(obstacle);
    else if (label === "Fridge") drawFridge(obstacle);
    else if (label === "Planter") drawPlanter(obstacle);
    else if (label === "Grill") drawGrill(obstacle);
    else if (label === "Chair") drawChair(obstacle);
    else if (label === "Boxes") drawBoxes(obstacle);
    else if (label === "Toy Bin") drawToyBin(obstacle);
    else drawCabinetLike(obstacle);

    ctx.shadowColor = "transparent";
    ctx.strokeStyle = "rgba(244, 240, 232, 0.24)";
    ctx.lineWidth = 2;
    drawObstacleOutline(obstacle, 4);
    ctx.stroke();
    ctx.restore();
  }

  function drawObstacleOutline(obstacle, inset) {
    if (obstacle.shape === "ellipse") {
      ctx.beginPath();
      ctx.ellipse(obstacle.cx, obstacle.cy, Math.max(1, obstacle.rx - inset), Math.max(1, obstacle.ry - inset), 0, 0, TAU);
      return;
    }
    if (obstacle.shape === "capsule") {
      capsulePath(ctx, obstacle.x + inset, obstacle.y + inset, obstacle.w - inset * 2, obstacle.h - inset * 2);
      return;
    }
    roundRect(ctx, obstacle.x + inset, obstacle.y + inset, obstacle.w - inset * 2, obstacle.h - inset * 2, 6);
  }

  function capsulePath(context, x, y, w, h) {
    roundRect(context, x, y, w, h, Math.min(w, h) / 2);
  }

  function drawCouch(item) {
    ctx.fillStyle = shade(item.color, 16);
    roundRect(ctx, item.x + item.w * 0.05, item.y + item.h * 0.15, item.w * 0.9, item.h * 0.68, 12);
    ctx.fill();
    ctx.fillStyle = shade(item.color, -18);
    roundRect(ctx, item.x + item.w * 0.08, item.y + item.h * 0.58, item.w * 0.84, item.h * 0.28, 10);
    ctx.fill();
    for (let i = 1; i < 3; i += 1) {
      ctx.strokeStyle = "rgba(255,255,255,0.25)";
      ctx.beginPath();
      ctx.moveTo(item.x + item.w * i / 3, item.y + item.h * 0.22);
      ctx.lineTo(item.x + item.w * i / 3, item.y + item.h * 0.78);
      ctx.stroke();
    }
  }

  function drawBed(item) {
    ctx.fillStyle = "#f4f0e8";
    roundRect(ctx, item.x + item.w * 0.08, item.y + item.h * 0.1, item.w * 0.84, item.h * 0.78, 10);
    ctx.fill();
    ctx.fillStyle = item.color;
    roundRect(ctx, item.x + item.w * 0.08, item.y + item.h * 0.38, item.w * 0.84, item.h * 0.5, 10);
    ctx.fill();
    ctx.fillStyle = "#cbd5e1";
    roundRect(ctx, item.x + item.w * 0.14, item.y + item.h * 0.16, item.w * 0.28, item.h * 0.18, 6);
    ctx.fill();
  }

  function drawTable(item) {
    ctx.fillStyle = shade(item.color, 18);
    ctx.beginPath();
    ctx.ellipse(item.x + item.w / 2, item.y + item.h / 2, item.w * 0.45, item.h * 0.42, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.22)";
    ctx.beginPath();
    ctx.ellipse(item.x + item.w / 2, item.y + item.h * 0.38, item.w * 0.26, item.h * 0.1, 0, 0, TAU);
    ctx.fill();
  }

  function drawTv(item) {
    ctx.fillStyle = "#020617";
    roundRect(ctx, item.x + item.w * 0.08, item.y + item.h * 0.1, item.w * 0.84, item.h * 0.58, 6);
    ctx.fill();
    ctx.fillStyle = "rgba(110,198,255,0.32)";
    roundRect(ctx, item.x + item.w * 0.14, item.y + item.h * 0.16, item.w * 0.72, item.h * 0.44, 4);
    ctx.fill();
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(item.x + item.w * 0.44, item.y + item.h * 0.68, item.w * 0.12, item.h * 0.2);
  }

  function drawCar(item) {
    ctx.fillStyle = shade(item.color, 20);
    roundRect(ctx, item.x + item.w * 0.06, item.y + item.h * 0.16, item.w * 0.88, item.h * 0.68, 20);
    ctx.fill();
    ctx.fillStyle = "rgba(110,198,255,0.35)";
    roundRect(ctx, item.x + item.w * 0.32, item.y + item.h * 0.22, item.w * 0.36, item.h * 0.24, 8);
    ctx.fill();
    ctx.fillStyle = "#101517";
    ctx.beginPath();
    ctx.arc(item.x + item.w * 0.18, item.y + item.h * 0.78, 10, 0, TAU);
    ctx.arc(item.x + item.w * 0.82, item.y + item.h * 0.78, 10, 0, TAU);
    ctx.fill();
  }

  function drawFridge(item) {
    ctx.fillStyle = "#e5e7eb";
    roundRect(ctx, item.x + item.w * 0.1, item.y + item.h * 0.08, item.w * 0.8, item.h * 0.84, 8);
    ctx.fill();
    ctx.strokeStyle = "#94a3b8";
    ctx.beginPath();
    ctx.moveTo(item.x + item.w * 0.12, item.y + item.h * 0.43);
    ctx.lineTo(item.x + item.w * 0.88, item.y + item.h * 0.43);
    ctx.stroke();
    ctx.fillStyle = "#d65f5f";
    ctx.fillRect(item.x + item.w * 0.68, item.y + item.h * 0.54, 8, 8);
  }

  function drawPlanter(item) {
    ctx.fillStyle = "#7c2d12";
    ctx.beginPath();
    ctx.ellipse(item.x + item.w * 0.5, item.y + item.h * 0.58, item.w * 0.36, item.h * 0.26, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "#22c55e";
    for (let i = 0; i < 6; i += 1) {
      ctx.beginPath();
      ctx.ellipse(item.x + item.w * (0.2 + i * 0.12), item.y + item.h * 0.38, item.w * 0.08, item.h * 0.22, -0.5 + i * 0.2, 0, TAU);
      ctx.fill();
    }
  }

  function drawGrill(item) {
    ctx.fillStyle = "#101517";
    ctx.beginPath();
    ctx.ellipse(item.x + item.w * 0.5, item.y + item.h * 0.42, item.w * 0.34, item.h * 0.28, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = "#e5e7eb";
    ctx.lineWidth = 2;
    for (let i = 1; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(item.x + item.w * (0.26 + i * 0.12), item.y + item.h * 0.2);
      ctx.lineTo(item.x + item.w * (0.26 + i * 0.12), item.y + item.h * 0.62);
      ctx.stroke();
    }
    ctx.fillStyle = "#d65f5f";
    ctx.beginPath();
    ctx.arc(item.x + item.w * 0.5, item.y + item.h * 0.36, 5, 0, TAU);
    ctx.fill();
  }

  function drawChair(item) {
    ctx.fillStyle = shade(item.color, 16);
    ctx.beginPath();
    ctx.ellipse(item.x + item.w * 0.5, item.y + item.h * 0.46, item.w * 0.32, item.h * 0.24, 0, 0, TAU);
    ctx.fill();
    roundRect(ctx, item.x + item.w * 0.3, item.y + item.h * 0.62, item.w * 0.4, item.h * 0.18, 5);
    ctx.fill();
  }

  function drawBoxes(item) {
    ctx.fillStyle = shade(item.color, 12);
    roundRect(ctx, item.x + item.w * 0.08, item.y + item.h * 0.14, item.w * 0.38, item.h * 0.36, 4);
    ctx.fill();
    roundRect(ctx, item.x + item.w * 0.48, item.y + item.h * 0.16, item.w * 0.4, item.h * 0.32, 4);
    ctx.fill();
    roundRect(ctx, item.x + item.w * 0.22, item.y + item.h * 0.52, item.w * 0.5, item.h * 0.34, 4);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.25)";
    ctx.beginPath();
    ctx.moveTo(item.x + item.w * 0.22, item.y + item.h * 0.69);
    ctx.lineTo(item.x + item.w * 0.72, item.y + item.h * 0.69);
    ctx.stroke();
  }

  function drawToyBin(item) {
    ctx.fillStyle = item.color;
    roundRect(ctx, item.x + item.w * 0.12, item.y + item.h * 0.32, item.w * 0.76, item.h * 0.5, 8);
    ctx.fill();
    ctx.fillStyle = "#d8a63f";
    ctx.beginPath();
    ctx.arc(item.x + item.w * 0.32, item.y + item.h * 0.3, 8, 0, TAU);
    ctx.arc(item.x + item.w * 0.54, item.y + item.h * 0.26, 7, 0, TAU);
    ctx.arc(item.x + item.w * 0.68, item.y + item.h * 0.32, 6, 0, TAU);
    ctx.fill();
  }

  function drawCabinetLike(item) {
    ctx.fillStyle = shade(item.color, 12);
    roundRect(ctx, item.x + item.w * 0.08, item.y + item.h * 0.12, item.w * 0.84, item.h * 0.74, 7);
    ctx.fill();
    ctx.strokeStyle = "rgba(0,0,0,0.22)";
    ctx.beginPath();
    ctx.moveTo(item.x + item.w * 0.5, item.y + item.h * 0.15);
    ctx.lineTo(item.x + item.w * 0.5, item.y + item.h * 0.82);
    ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,0.35)";
    ctx.beginPath();
    ctx.arc(item.x + item.w * 0.44, item.y + item.h * 0.48, 3, 0, TAU);
    ctx.arc(item.x + item.w * 0.56, item.y + item.h * 0.48, 3, 0, TAU);
    ctx.fill();
  }

  function drawPlayer() {
    if (!player) return;
    ctx.save();
    ctx.translate(player.x, player.y);
    const flicker = player.invuln > 0 ? 0.65 + Math.sin(animationFrame * 0.8) * 0.25 : 1;
    ctx.globalAlpha = flicker;

    ctx.save();
    ctx.rotate(player.angle);
    ctx.fillStyle = "#17130b";
    roundRect(ctx, player.r * 0.25, -7, 42, 14, 7);
    ctx.fill();
    ctx.fillStyle = "#d65f5f";
    roundRect(ctx, player.r * 0.95, -4, 20, 8, 4);
    ctx.fill();
    ctx.strokeStyle = "#d8a63f";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(player.r + 30, 0);
    ctx.lineTo(player.r + 60, 0);
    ctx.stroke();
    ctx.restore();

    ctx.shadowColor = "rgba(0, 0, 0, 0.45)";
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 8;
    drawPortraitSticker(images.get("paul"), 0, 0, player.r, "#d8a63f", 6);
    ctx.shadowColor = "transparent";

    ctx.strokeStyle = "rgba(216, 95, 95, 0.65)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, player.r + 10 + Math.sin(animationFrame * 0.08) * 2, 0, TAU * player.doom);
    ctx.stroke();

    if (player.shield > 0 || shieldFlash > 0) {
      const shieldAlpha = Math.max(player.shield > 0 ? 0.72 : 0, shieldFlash * 0.9);
      ctx.globalAlpha = shieldAlpha;
      ctx.strokeStyle = "#6ec6ff";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, player.r + 16 + Math.sin(animationFrame * 0.12) * 2, 0, TAU);
      ctx.stroke();
      for (let i = 0; i < player.shield; i += 1) {
        const dotAngle = -Math.PI / 2 + i * 0.34;
        ctx.fillStyle = "#dff7ff";
        ctx.beginPath();
        ctx.arc(Math.cos(dotAngle) * (player.r + 22), Math.sin(dotAngle) * (player.r + 22), 3.6, 0, TAU);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawAimGuide() {
    if (!player || state !== "playing") return;
    ctx.save();
    ctx.globalAlpha = 0.34;
    ctx.strokeStyle = "#d8a63f";
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 10]);
    ctx.beginPath();
    ctx.moveTo(player.x, player.y);
    ctx.lineTo(cursor.x, cursor.y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 0.85;
    ctx.strokeStyle = "#f4f0e8";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cursor.x, cursor.y, 13, 0, TAU);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cursor.x - 20, cursor.y);
    ctx.lineTo(cursor.x - 7, cursor.y);
    ctx.moveTo(cursor.x + 7, cursor.y);
    ctx.lineTo(cursor.x + 20, cursor.y);
    ctx.moveTo(cursor.x, cursor.y - 20);
    ctx.lineTo(cursor.x, cursor.y - 7);
    ctx.moveTo(cursor.x, cursor.y + 7);
    ctx.lineTo(cursor.x, cursor.y + 20);
    ctx.stroke();
    ctx.restore();
  }

  function drawEnemies() {
    enemies.forEach((enemy) => {
      if (!enemy.alive) return;
      if (enemy.role === "jumper" && enemy.jump && enemy.jump.state === "tell") {
        drawLandingTell(enemy.jump.tx, enemy.jump.ty, enemy.r + 22, enemy.jump.timer / enemy.jump.max);
      }

      ctx.save();
      let y = enemy.y;
      let scaleY = 1;
      if (enemy.role === "jumper" && enemy.jump && enemy.jump.state === "air") {
        const t = 1 - enemy.jump.timer / enemy.jump.max;
        y -= Math.sin(t * Math.PI) * 72;
        scaleY = 0.92;
      }
      ctx.translate(enemy.x, y);
      ctx.rotate(Math.sin(enemy.wobble) * 0.055);
      ctx.scale(1, scaleY);
      ctx.shadowColor = "rgba(0, 0, 0, 0.4)";
      ctx.shadowBlur = 14;
      ctx.shadowOffsetY = 8;
      const isMimeSummoner = enemy.key === "mime" && enemy.canSummon;
      const isMimeClone = enemy.key === "mime" && !enemy.canSummon;
      const ring = enemy.flash > 0 ? "#f4f0e8" : enemy.doomed > 0 ? "#d65f5f" : enemy.buffTimer > 0 ? "#b86f4a" : isMimeSummoner ? "#f2c85b" : isMimeClone ? "#7a8088" : enemy.color;
      if (isMimeClone) ctx.filter = "grayscale(1) brightness(0.72)";
      drawPortraitSticker(images.get(enemy.key), 0, 0, enemy.r, ring, isMimeSummoner ? 8 : enemy.buffTimer > 0 ? 7 : 5);
      ctx.filter = "none";
      if (isMimeSummoner) drawMimeSummonerBadge(enemy.r);
      ctx.shadowColor = "transparent";

      const hp = clamp(enemy.hp / enemy.maxHp, 0, 1);
      ctx.strokeStyle = "rgba(0, 0, 0, 0.58)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, enemy.r + 8, -Math.PI / 2, Math.PI * 1.5);
      ctx.stroke();
      ctx.strokeStyle = ring;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, enemy.r + 8, -Math.PI / 2, -Math.PI / 2 + TAU * hp);
      ctx.stroke();

      if (enemy.windup) drawEnemyWindup(enemy);
      ctx.restore();
    });
  }

  function drawMimeSummonerBadge(radius) {
    ctx.save();
    const y = -radius - 18;
    ctx.shadowColor = "rgba(242, 200, 91, 0.75)";
    ctx.shadowBlur = 12;
    ctx.fillStyle = "#f2c85b";
    ctx.beginPath();
    star(ctx, 0, y, 5, 6, 13);
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.strokeStyle = "#050708";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
  }

  function drawEnemyWindup(enemy) {
    const progress = 1 - enemy.windup.timer / enemy.windup.max;
    ctx.save();
    ctx.rotate(enemy.windup.angle);
    if (enemy.windup.type === "card") {
      ctx.strokeStyle = "rgba(255, 107, 138, 0.85)";
      ctx.lineWidth = 4;
      ctx.setLineDash([12, 8]);
      ctx.beginPath();
      ctx.moveTo(enemy.r + 10, 0);
      ctx.lineTo(enemy.r + 150 + progress * 80, 0);
      ctx.stroke();
    } else if (enemy.windup.type === "bubble") {
      ctx.strokeStyle = "rgba(110, 198, 255, 0.85)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(enemy.r + 24, 0, 10 + progress * 15, 0, TAU);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawLandingTell(x, y, radius, progressLeft) {
    ctx.save();
    ctx.globalAlpha = 0.35 + (1 - progressLeft) * 0.35;
    ctx.fillStyle = "#facc15";
    ctx.beginPath();
    ctx.ellipse(x, y, radius, radius * 0.46, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y, radius * (1.2 - progressLeft * 0.5), 0, TAU);
    ctx.stroke();
    ctx.restore();
  }

  function drawBullets() {
    bullets.forEach((bullet) => {
      ctx.save();
      ctx.translate(bullet.x, bullet.y);
      ctx.rotate(Math.atan2(bullet.vy, bullet.vx));
      ctx.fillStyle = bullet.color;
      ctx.shadowColor = bullet.color;
      ctx.shadowBlur = 14;
      roundRect(ctx, -bullet.r, -bullet.r * 0.55, bullet.r * 3.4, bullet.r * 1.1, bullet.r);
      ctx.fill();
      ctx.restore();
    });
  }

  function drawProjectiles() {
    enemyProjectiles.forEach((projectile) => {
      ctx.save();
      ctx.translate(projectile.x, projectile.y);
      ctx.rotate(projectile.spin);
      ctx.shadowColor = projectile.color;
      ctx.shadowBlur = 12;
      if (projectile.type === "card") {
        ctx.fillStyle = "#f4f0e8";
        roundRect(ctx, -11, -15, 22, 30, 4);
        ctx.fill();
        ctx.strokeStyle = projectile.color;
        ctx.lineWidth = 3;
        roundRect(ctx, -8, -12, 16, 24, 3);
        ctx.stroke();
        ctx.fillStyle = projectile.color;
        ctx.fillRect(-3, -5, 6, 10);
      } else {
        ctx.fillStyle = "rgba(110, 198, 255, 0.38)";
        ctx.beginPath();
        ctx.arc(0, 0, projectile.r, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = "#dff7ff";
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      ctx.restore();
    });
  }

  function drawBubbleTrails() {
    bubbleTrails.forEach((trail) => {
      ctx.save();
      ctx.globalAlpha = 0.2 * clamp(trail.life / trail.maxLife, 0, 1);
      ctx.fillStyle = "#6ec6ff";
      ctx.beginPath();
      ctx.arc(trail.x, trail.y, trail.r, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = trail.shield ? "rgba(244, 240, 232, 0.82)" : "rgba(255, 255, 255, 0.42)";
      ctx.lineWidth = trail.shield ? 3 : 2;
      ctx.stroke();
      ctx.restore();
    });
  }

  function drawFood() {
    foodItems.forEach((food) => {
      ctx.save();
      ctx.translate(food.x, food.y);
      ctx.rotate(Math.sin(food.pulse) * 0.25);
      ctx.globalAlpha = clamp(food.life / food.maxLife, 0, 1);
      ctx.fillStyle = "#f97316";
      ctx.shadowColor = "#f97316";
      ctx.shadowBlur = 14;
      star(ctx, 0, 0, 6, 6, 15);
      ctx.fill();
      ctx.fillStyle = "#fde68a";
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, TAU);
      ctx.fill();
      ctx.restore();
    });
  }

  function drawTells() {
    tells.forEach((tell) => {
      const progress = 1 - tell.timer / tell.max;
      ctx.save();
      if (tell.type === "hex") {
        ctx.globalAlpha = 0.25 + progress * 0.45;
        ctx.fillStyle = "#c084fc";
        ctx.beginPath();
        ctx.arc(tell.x, tell.y, tell.r, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(tell.x, tell.y, tell.r * (0.45 + progress * 0.55), 0, TAU);
        ctx.stroke();
      } else if (tell.type === "broom") {
        ctx.globalAlpha = 0.25 + progress * 0.4;
        ctx.fillStyle = "#c084fc";
        roundRect(ctx, tell.x, tell.y, tell.w, tell.h, 8);
        ctx.fill();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 3;
        roundRect(ctx, tell.x + 5, tell.y + 5, tell.w - 10, tell.h - 10, 6);
        ctx.stroke();
      } else if (tell.type === "bless") {
        const caster = enemies.find((enemy) => enemy.id === tell.casterId);
        const target = enemies.find((enemy) => enemy.id === tell.targetId);
        if (caster && target) {
          ctx.globalAlpha = 0.35 + progress * 0.45;
          ctx.strokeStyle = "#c084fc";
          ctx.lineWidth = 5;
          ctx.setLineDash([10, 8]);
          ctx.beginPath();
          ctx.moveTo(caster.x, caster.y);
          ctx.lineTo(target.x, target.y);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.beginPath();
          ctx.arc(target.x, target.y, target.r + 14 + Math.sin(progress * TAU) * 5, 0, TAU);
          ctx.stroke();
        }
      } else if (tell.type === "mime") {
        ctx.globalAlpha = 0.3 + progress * 0.35;
        ctx.strokeStyle = "#f8fafc";
        ctx.lineWidth = 4;
        ctx.setLineDash([8, 7]);
        ctx.beginPath();
        ctx.arc(tell.x, tell.y, tell.r * (0.5 + progress * 0.5), 0, TAU);
        ctx.stroke();
      }
      ctx.restore();
    });
  }

  function drawHazards() {
    hazards.forEach((hazard) => {
      ctx.save();
      const alpha = clamp(hazard.life / hazard.maxLife, 0, 1);
      if (hazard.kind === "hex") {
        ctx.globalAlpha = 0.56 * alpha;
        ctx.fillStyle = "#c084fc";
        ctx.beginPath();
        ctx.arc(hazard.x, hazard.y, hazard.r, 0, TAU);
        ctx.fill();
      } else if (hazard.kind === "curse") {
        ctx.globalAlpha = 0.22 * alpha;
        ctx.fillStyle = "#6d28d9";
        ctx.beginPath();
        ctx.arc(hazard.x, hazard.y, hazard.r, 0, TAU);
        ctx.fill();
      } else if (hazard.kind === "broom") {
        ctx.globalAlpha = 0.55 * alpha;
        ctx.fillStyle = "#c084fc";
        roundRect(ctx, hazard.x, hazard.y, hazard.w, hazard.h, 8);
        ctx.fill();
      }
      ctx.restore();
    });
  }

  function drawParticles() {
    particles.forEach((particle) => {
      ctx.save();
      ctx.globalAlpha = clamp(particle.life / particle.maxLife, 0, 1);
      ctx.fillStyle = particle.color;
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.r, 0, TAU);
      ctx.fill();
      ctx.restore();
    });
  }

  function drawFloatingText() {
    floatingText.forEach((item) => {
      ctx.save();
      ctx.globalAlpha = clamp(item.life, 0, 1);
      ctx.fillStyle = item.color;
      ctx.strokeStyle = "rgba(0, 0, 0, 0.5)";
      ctx.lineWidth = 4;
      ctx.font = "900 17px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.strokeText(item.text, item.x, item.y);
      ctx.fillText(item.text, item.x, item.y);
      ctx.restore();
    });
  }

  function drawDoomOverlay() {
    if (doomFlash <= 0) return;
    ctx.save();
    ctx.globalAlpha = doomFlash * 0.24;
    ctx.fillStyle = "#d65f5f";
    ctx.fillRect(0, 0, width, height);
    ctx.globalAlpha = doomFlash * 0.46;
    ctx.strokeStyle = "#d8a63f";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(player.x, player.y, player.specialRadius * (1.2 - doomFlash * 0.55), 0, TAU);
    ctx.stroke();
    ctx.restore();
  }

  function drawDamageOverlays() {
    if (hurtFlash <= 0 && shieldFlash <= 0) return;
    ctx.save();
    if (hurtFlash > 0) {
      ctx.globalAlpha = hurtFlash * 0.2;
      ctx.fillStyle = "#d65f5f";
      ctx.fillRect(0, 0, width, height);
      ctx.globalAlpha = hurtFlash * 0.55;
      ctx.strokeStyle = "#ffb4a8";
      ctx.lineWidth = 18;
      ctx.strokeRect(9, 9, width - 18, height - 18);
    }
    if (shieldFlash > 0) {
      ctx.globalAlpha = shieldFlash * 0.18;
      ctx.fillStyle = "#6ec6ff";
      ctx.fillRect(0, 0, width, height);
      ctx.globalAlpha = shieldFlash * 0.48;
      ctx.strokeStyle = "#dff7ff";
      ctx.lineWidth = 14;
      ctx.strokeRect(7, 7, width - 14, height - 14);
    }
    ctx.restore();
  }

  function drawVignette() {
    const gradient = ctx.createRadialGradient(width / 2, height / 2, Math.min(width, height) * 0.18, width / 2, height / 2, Math.max(width, height) * 0.72);
    gradient.addColorStop(0, "rgba(0, 0, 0, 0)");
    gradient.addColorStop(1, "rgba(0, 0, 0, 0.32)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
  }

  function drawPortraitSticker(image, x, y, radius, color, border) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, radius + border + 2, 0, TAU);
    ctx.fillStyle = "#f4f0e8";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, y, radius + border - 1, 0, TAU);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, TAU);
    ctx.clip();
    if (image && image.complete && image.naturalWidth) {
      ctx.drawImage(image, x - radius, y - radius, radius * 2, radius * 2);
    } else {
      ctx.fillStyle = "#101517";
      ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    }
    ctx.restore();
  }

  function updateParticles(dt) {
    particles = particles.filter((particle) => {
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.vx *= Math.pow(0.08, dt);
      particle.vy *= Math.pow(0.08, dt);
      particle.life -= dt;
      return particle.life > 0;
    });
  }

  function updateFloatingText(dt) {
    floatingText = floatingText.filter((item) => {
      item.y += item.vy * dt;
      item.life -= dt;
      return item.life > 0;
    });
  }

  function addParticle(x, y, color, life, radius, vx, vy) {
    particles.push({ x, y, color, life, maxLife: life, r: radius, vx, vy });
  }

  function burstParticles(x, y, count, color, force) {
    for (let i = 0; i < count; i += 1) {
      const angle = Math.random() * TAU;
      const speed = random(40, 245) * force;
      addParticle(x, y, color, random(0.28, 0.85), random(2, 5.5), Math.cos(angle) * speed, Math.sin(angle) * speed);
    }
  }

  function resolveCircleRoom(entity, affectVelocity) {
    if (!room) return;
    const beforeX = entity.x;
    const beforeY = entity.y;
    entity.x = clamp(entity.x, room.x + entity.r, room.x + room.w - entity.r);
    entity.y = clamp(entity.y, room.y + entity.r, room.y + room.h - entity.r);
    room.obstacles.forEach((obstacle) => resolveCircleObstacle(entity, obstacle));
    if (affectVelocity) {
      if (Math.abs(entity.x - beforeX) > 0.01) entity.vx *= 0.25;
      if (Math.abs(entity.y - beforeY) > 0.01) entity.vy *= 0.25;
    }
  }

  function resolveCircleObstacle(entity, obstacle) {
    if (obstacle.shape === "ellipse") {
      resolveCircleEllipse(entity, obstacle);
      return;
    }
    if (obstacle.shape === "capsule") {
      resolveCircleCapsule(entity, obstacle);
      return;
    }
    resolveCircleRect(entity, obstacle);
  }

  function resolveCircleRect(entity, obstacle) {
    if (!circleRectOverlap(entity.x, entity.y, entity.r, obstacle)) return;
    const nearestX = clamp(entity.x, obstacle.x, obstacle.x + obstacle.w);
    const nearestY = clamp(entity.y, obstacle.y, obstacle.y + obstacle.h);
    let dx = entity.x - nearestX;
    let dy = entity.y - nearestY;
    let dist = Math.hypot(dx, dy);

    if (dist === 0) {
      const left = Math.abs(entity.x - obstacle.x);
      const right = Math.abs(entity.x - (obstacle.x + obstacle.w));
      const top = Math.abs(entity.y - obstacle.y);
      const bottom = Math.abs(entity.y - (obstacle.y + obstacle.h));
      const min = Math.min(left, right, top, bottom);
      if (min === left) dx = -1;
      else if (min === right) dx = 1;
      else if (min === top) dy = -1;
      else dy = 1;
      dist = 1;
    }

    const push = entity.r - dist + 0.4;
    entity.x += dx / dist * push;
    entity.y += dy / dist * push;
  }

  function resolveCircleEllipse(entity, obstacle) {
    if (!circleEllipseOverlap(entity.x, entity.y, entity.r, obstacle)) return;
    let dx = entity.x - obstacle.cx;
    let dy = entity.y - obstacle.cy;
    let dir = Math.hypot(dx, dy);
    if (dir === 0) {
      dx = 1;
      dy = 0;
      dir = 1;
    }

    const nx = dx / dir;
    const ny = dy / dir;
    const ellipseScale = Math.sqrt(dx * dx / (obstacle.rx * obstacle.rx) + dy * dy / (obstacle.ry * obstacle.ry)) || 1;
    const boundaryX = obstacle.cx + dx / ellipseScale;
    const boundaryY = obstacle.cy + dy / ellipseScale;
    const boundaryDist = distance(entity.x, entity.y, boundaryX, boundaryY);
    const push = ellipseScale < 1 ? boundaryDist + entity.r + 0.4 : Math.max(0, entity.r - boundaryDist + 0.4);
    entity.x += nx * push;
    entity.y += ny * push;
  }

  function resolveCircleCapsule(entity, obstacle) {
    if (!circleCapsuleOverlap(entity.x, entity.y, entity.r, obstacle)) return;
    const capsuleInfo = getCapsuleInfo(obstacle);
    const nearest = nearestPointOnSegment(entity.x, entity.y, capsuleInfo.ax, capsuleInfo.ay, capsuleInfo.bx, capsuleInfo.by);
    let dx = entity.x - nearest.x;
    let dy = entity.y - nearest.y;
    let dist = Math.hypot(dx, dy);
    if (dist === 0) {
      dx = obstacle.w >= obstacle.h ? 0 : 1;
      dy = obstacle.w >= obstacle.h ? 1 : 0;
      dist = 1;
    }
    const push = entity.r + capsuleInfo.r - dist + 0.4;
    entity.x += dx / dist * push;
    entity.y += dy / dist * push;
  }

  function pointInsideAnyObstacle(x, y, radius) {
    return room && room.obstacles.some((obstacle) => circleObstacleOverlap(x, y, radius, obstacle));
  }

  function pointInRoom(x, y, margin) {
    return room && x >= room.x - margin && x <= room.x + room.w + margin && y >= room.y - margin && y <= room.y + room.h + margin;
  }

  function clampPointToRoom(x, y, margin) {
    return {
      x: clamp(x, room.x + margin, room.x + room.w - margin),
      y: clamp(y, room.y + margin, room.y + room.h - margin)
    };
  }

  function circleObstacleOverlap(cx, cy, radius, obstacle) {
    if (obstacle.shape === "ellipse") return circleEllipseOverlap(cx, cy, radius, obstacle);
    if (obstacle.shape === "capsule") return circleCapsuleOverlap(cx, cy, radius, obstacle);
    return circleRectOverlap(cx, cy, radius, obstacle);
  }

  function circleEllipseOverlap(cx, cy, radius, obstacle) {
    const rx = obstacle.rx + radius;
    const ry = obstacle.ry + radius;
    const dx = cx - obstacle.cx;
    const dy = cy - obstacle.cy;
    return dx * dx / (rx * rx) + dy * dy / (ry * ry) < 1;
  }

  function circleCapsuleOverlap(cx, cy, radius, obstacle) {
    const capsuleInfo = getCapsuleInfo(obstacle);
    const nearest = nearestPointOnSegment(cx, cy, capsuleInfo.ax, capsuleInfo.ay, capsuleInfo.bx, capsuleInfo.by);
    return distance(cx, cy, nearest.x, nearest.y) < radius + capsuleInfo.r;
  }

  function circleRectOverlap(cx, cy, radius, rectRef) {
    const x = clamp(cx, rectRef.x, rectRef.x + rectRef.w);
    const y = clamp(cy, rectRef.y, rectRef.y + rectRef.h);
    return distance(cx, cy, x, y) < radius;
  }

  function getCapsuleInfo(obstacle) {
    const r = Math.min(obstacle.w, obstacle.h) / 2;
    if (obstacle.w >= obstacle.h) {
      const y = obstacle.y + obstacle.h / 2;
      return { ax: obstacle.x + r, ay: y, bx: obstacle.x + obstacle.w - r, by: y, r };
    }
    const x = obstacle.x + obstacle.w / 2;
    return { ax: x, ay: obstacle.y + r, bx: x, by: obstacle.y + obstacle.h - r, r };
  }

  function nearestPointOnSegment(px, py, ax, ay, bx, by) {
    const abx = bx - ax;
    const aby = by - ay;
    const abLen = abx * abx + aby * aby || 1;
    const t = clamp(((px - ax) * abx + (py - ay) * aby) / abLen, 0, 1);
    return {
      x: ax + abx * t,
      y: ay + aby * t
    };
  }

  function updateHud() {
    if (!player) return;
    if (lastHud.score !== score) {
      scoreText.textContent = String(score);
      lastHud.score = score;
    }
    if (lastHud.room !== roomNumber) {
      waveText.textContent = String(roomNumber);
      lastHud.room = roomNumber;
    }
    if (lastHud.best !== bestScore) {
      bestText.textContent = String(bestScore);
      lastHud.best = bestScore;
    }
    const doom = Math.round(player.doom * 100);
    if (lastHud.doom !== doom) {
      energyFill.style.width = doom + "%";
      lastHud.doom = doom;
    }
    hud.classList.toggle("doom-ready", player.doom >= 1);
    const hp = Math.max(0, Math.ceil(player.hp));
    if (lastHud.hp !== hp || lastHud.maxHp !== player.maxHp) {
      heartText.textContent = "";
      for (let i = 0; i < player.maxHp; i += 1) {
        const heart = document.createElement("span");
        heart.className = "heart" + (i >= hp ? " empty" : "");
        heartText.appendChild(heart);
      }
      lastHud.hp = hp;
      lastHud.maxHp = player.maxHp;
    }
  }

  function setHudVisible(visible) {
    hud.style.display = visible ? "grid" : "none";
  }

  function setTopActionsVisible(visible) {
    if (topActions) topActions.style.display = visible ? "flex" : "none";
  }

  function soundMenuLabel() {
    return muted ? "Sound Off" : "Sound On";
  }

  function toggleSound(event) {
    muted = !muted;
    if (event && event.currentTarget) event.currentTarget.textContent = soundMenuLabel();
    resumeAudio();
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 1700);
  }

  function resumeAudio() {
    if (!audioContext) {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (AudioCtor) audioContext = new AudioCtor();
    }
    if (audioContext && audioContext.state === "suspended") audioContext.resume();
  }

  function playTone(frequency, duration, type, volume) {
    if (muted || !audioContext) return;
    const now = audioContext.currentTime;
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start(now);
    oscillator.stop(now + duration + 0.02);
  }

  function readBestScore() {
    try {
      return Number(localStorage.getItem(STORAGE_KEY) || 0);
    } catch (error) {
      return 0;
    }
  }

  function writeBestScore(value) {
    try {
      localStorage.setItem(STORAGE_KEY, String(value));
    } catch (error) {
      return undefined;
    }
    return undefined;
  }

  function loop(time) {
    const dt = Math.min(0.033, (time - lastTime) / 1000 || 0);
    lastTime = time;
    animationFrame += 1;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  function handleKeyDown(event) {
    const key = event.key.toLowerCase();
    if ([" ", "enter", "arrowleft", "arrowright", "arrowup", "arrowdown", "w", "a", "s", "d"].includes(key)) {
      event.preventDefault();
    }

    if ((state === "menu" || state === "gameover") && key === "enter" && !event.repeat) {
      startRun();
      return;
    }

    if (state === "paused" && key === "enter" && !event.repeat) {
      togglePause();
      return;
    }

    if (state === "upgrading") {
      const choice = Number(key);
      if (choice >= 1 && choice <= 3) {
        selectUpgrade(choice - 1);
        return;
      }
    }

    if (state === "playing") {
      if (key === " " && !event.repeat) useSpecial();
    }

    if (key === "p" || key === "escape") togglePause();
    if (key === "m" && !event.repeat) {
      toggleSound();
    }
    keys.add(key);
  }

  function handleKeyUp(event) {
    keys.delete(event.key.toLowerCase());
  }

  function updateCursorFromEvent(event) {
    const rect = canvas.getBoundingClientRect();
    cursor.x = clamp(event.clientX - rect.left, 0, width);
    cursor.y = clamp(event.clientY - rect.top, 0, height);
    cursor.active = true;
  }

  function blurActiveElement() {
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  }

  function roundRect(context, x, y, w, h, radius) {
    const r = Math.min(radius, w / 2, h / 2);
    context.beginPath();
    context.moveTo(x + r, y);
    context.arcTo(x + w, y, x + w, y + h, r);
    context.arcTo(x + w, y + h, x, y + h, r);
    context.arcTo(x, y + h, x, y, r);
    context.arcTo(x, y, x + w, y, r);
    context.closePath();
  }

  function star(context, x, y, points, inner, outer) {
    context.beginPath();
    for (let i = 0; i < points * 2; i += 1) {
      const radius = i % 2 ? inner : outer;
      const angle = -Math.PI / 2 + i * Math.PI / points;
      const px = x + Math.cos(angle) * radius;
      const py = y + Math.sin(angle) * radius;
      if (i === 0) context.moveTo(px, py);
      else context.lineTo(px, py);
    }
    context.closePath();
  }

  function angleDelta(from, to) {
    return Math.atan2(Math.sin(to - from), Math.cos(to - from));
  }

  function easeInOut(t) {
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  }

  function distance(x1, y1, x2, y2) {
    return Math.hypot(x2 - x1, y2 - y1);
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function random(min, max) {
    return min + Math.random() * (max - min);
  }

  function shade(hex, amount) {
    if (!/^#[0-9a-f]{6}$/i.test(hex)) return hex;
    const value = Number.parseInt(hex.slice(1), 16);
    const r = clamp((value >> 16) + amount, 0, 255);
    const g = clamp(((value >> 8) & 255) + amount, 0, 255);
    const b = clamp((value & 255) + amount, 0, 255);
    return "#" + [r, g, b].map((part) => Math.round(part).toString(16).padStart(2, "0")).join("");
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  window.addEventListener("resize", resizeCanvas);
  window.addEventListener("keydown", handleKeyDown);
  window.addEventListener("keyup", handleKeyUp);
  canvas.addEventListener("pointermove", updateCursorFromEvent);
  canvas.addEventListener("pointerdown", updateCursorFromEvent);
  canvas.addEventListener("contextmenu", (event) => event.preventDefault());

  startButton.addEventListener("click", startRun);
  menuButton.addEventListener("click", togglePause);

  resizeCanvas();
  loadImages();
  setHudVisible(false);
  setTopActionsVisible(false);
  bestText.textContent = String(bestScore);
  showMenu();
  requestAnimationFrame(loop);
})();
