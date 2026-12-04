/**
 * ByteCraft Solutions — Cenário 3D WebGL (Three.js)
 *
 * Escritório low-poly estilizado da ByteCraft Solutions com:
 * - Sala de Reunião (Chefe Carlos + maquete/holograma do PetShop)
 * - Estação de Trabalho (Terminal de POO + monitores dinâmicos + rack de servidores)
 * - Quadro UML / Referência do Trainee (Caderno)
 * - Movimentação acessível (WASD / Setas / clique no chão) + interação por clique ou tecla E
 * - Reação visual em tempo real no mundo 3D ao progresso da Fase 1
 * - Fallback elegante caso WebGL não esteja disponível no navegador
 */

import * as THREE from 'three';

export class OfficeScene3D {
  constructor(containerEl, callbacks = {}) {
    this.container = containerEl;
    this.onInteract = callbacks.onInteract || (() => {});
    this.onProximityChange = callbacks.onProximityChange || (() => {});

    this.inputPaused = false;
    this.webglAvailable = true;
    this.keys = new Set();
    this.clock = new THREE.Clock();
    this.walkTarget = null;
    this.pendingStationOnArrival = null;
    this.nearestStation = null;
    this.hoveredStation = null;
    this.particles = [];
    this.progressState = {
      meetingCompleted: false,
      completedTechnicalCount: 0,
      phaseCompleted: false,
      completedStages: {},
    };

    // Limites caminháveis do escritório
    this.bounds = { minX: -6.8, maxX: 6.8, minZ: -5.2, maxZ: 5.5 };

    // Definição das estações interativas
    this.stations = [
      {
        id: 'meeting',
        label: 'Sala de Reunião (Chefe Carlos)',
        actionHint: 'Conversar sobre o PetShop',
        position: new THREE.Vector3(-4.0, 0, -2.0),
        interactRadius: 2.8,
        standPoint: new THREE.Vector3(-2.3, 0, -0.8),
        color: 0xd97706,
        meshGroup: null,
        beacon: null,
        ring: null,
      },
      {
        id: 'workstation',
        label: 'Estação de Trabalho (Terminal POO)',
        actionHint: 'Abrir Terminal de POO',
        position: new THREE.Vector3(3.8, 0, -1.8),
        interactRadius: 2.6,
        standPoint: new THREE.Vector3(2.4, 0, -0.4),
        color: 0x1d5fa7,
        meshGroup: null,
        beacon: null,
        ring: null,
      },
      {
        id: 'notebook',
        label: 'Quadro UML do Trainee',
        actionHint: 'Abrir Caderno e Dicas',
        position: new THREE.Vector3(0.0, 0, -4.7),
        interactRadius: 2.5,
        standPoint: new THREE.Vector3(0.0, 0, -3.1),
        color: 0x15805d,
        meshGroup: null,
        beacon: null,
        ring: null,
      },
      {
        id: 'admin',
        label: 'Central Admin (Telemetria)',
        actionHint: 'Acessar Painel Admin',
        position: new THREE.Vector3(6.2, 0, 2.4),
        interactRadius: 2.5,
        standPoint: new THREE.Vector3(4.6, 0, 2.4),
        color: 0x6366f1,
        meshGroup: null,
        beacon: null,
        ring: null,
      },
    ];

    this.init();
  }

  init() {
    try {
      this.renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch (err) {
      console.warn('WebGL indisponível, ativando mapa interativo 2D de fallback:', err);
      this.webglAvailable = false;
      this.render2DFallback();
      return;
    }

    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(
      this.container.clientWidth || window.innerWidth,
      this.container.clientHeight || window.innerHeight
    );
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xe5edf4);
    this.scene.fog = new THREE.Fog(0xe5edf4, 18, 36);

    const aspect =
      (this.container.clientWidth || window.innerWidth) /
      (this.container.clientHeight || window.innerHeight);
    this.camera = new THREE.PerspectiveCamera(42, aspect, 0.1, 80);
    this.cameraOffset = new THREE.Vector3(0, 9.6, 11.4);
    this.cameraZoom = 1.0;

    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.interactiveMeshes = [];

    this.setupLights();
    this.buildOfficeArchitecture();
    this.buildMeetingRoom();
    this.buildWorkstation();
    this.buildUmlBoardStation();
    this.buildAdminTerminalStation();
    this.buildDecorProps();
    this.buildPlayerAvatar();
    this.buildWalkTargetMarker();

    this.camera.position.copy(this.player.position).add(this.cameraOffset);
    this.camera.lookAt(this.player.position.x, 0.8, this.player.position.z - 0.5);

    this.bindEvents();
    this.updateVisualFeedback();
    this.animate();
  }

  setupLights() {
    this.hemiLight = new THREE.HemisphereLight(0xf8fbff, 0xc7b299, 0.95);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff6e8, 1.35);
    this.sunLight.position.set(8, 14, 9);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(1024, 1024);
    this.sunLight.shadow.camera.near = 2;
    this.sunLight.shadow.camera.far = 34;
    this.sunLight.shadow.camera.left = -11;
    this.sunLight.shadow.camera.right = 11;
    this.sunLight.shadow.camera.top = 11;
    this.sunLight.shadow.camera.bottom = -11;
    this.sunLight.shadow.bias = -0.0008;
    this.scene.add(this.sunLight);

    // Luz dinâmica da Estação de Trabalho / Servidor que muda do caos (âmbar) para calma (esmeralda)
    this.statusPointLight = new THREE.PointLight(0xe67e22, 1.6, 11);
    this.statusPointLight.position.set(4.1, 2.8, -2.0);
    this.scene.add(this.statusPointLight);
  }

  createWoodFloorTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#d9bc96';
    ctx.fillRect(0, 0, 512, 512);

    const planks = 8;
    const plankH = 512 / planks;
    for (let i = 0; i < planks; i += 1) {
      const shade = i % 2 === 0 ? '#d5b58c' : '#dec39e';
      ctx.fillStyle = shade;
      ctx.fillRect(0, i * plankH, 512, plankH - 2);
      ctx.fillStyle = 'rgba(110, 78, 46, 0.16)';
      ctx.fillRect(0, (i + 1) * plankH - 2, 512, 2);

      const seamX = ((i * 173) % 420) + 46;
      ctx.fillRect(seamX, i * plankH, 2, plankH);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 3);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  createSignTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#1b2838';
    ctx.fillRect(0, 0, 512, 128);
    ctx.fillStyle = '#1d5fa7';
    ctx.fillRect(0, 0, 14, 128);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 38px sans-serif';
    ctx.fillText('ByteCraft Solutions', 38, 66);

    ctx.fillStyle = '#93c5fd';
    ctx.font = '500 20px monospace';
    ctx.fillText('STUDIO DE ENGENHARIA • POO LAB', 38, 98);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  buildOfficeArchitecture() {
    const floorMat = new THREE.MeshStandardMaterial({
      map: this.createWoodFloorTexture(),
      roughness: 0.78,
      metalness: 0.04,
    });
    const floor = new THREE.Mesh(new THREE.BoxGeometry(16.6, 0.3, 13.4), floorMat);
    floor.position.set(0, -0.15, 0);
    floor.receiveShadow = true;
    floor.name = 'walkable_floor';
    this.floorMesh = floor;
    this.scene.add(floor);

    // Base arquitetônica externa (moldura elegante)
    const plinth = new THREE.Mesh(
      new THREE.BoxGeometry(17.2, 0.42, 14.0),
      new THREE.MeshStandardMaterial({ color: 0x263445, roughness: 0.85 })
    );
    plinth.position.set(0, -0.36, 0);
    this.scene.add(plinth);

    const wallMat = new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.9 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x243447, roughness: 0.7 });

    // Parede traseira
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(16.6, 4.4, 0.35), wallMat);
    backWall.position.set(0, 2.2, -6.5);
    backWall.receiveShadow = true;
    backWall.castShadow = true;
    this.scene.add(backWall);

    // Parede esquerda
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.35, 4.4, 13.4), wallMat);
    leftWall.position.set(-8.15, 2.2, 0);
    leftWall.receiveShadow = true;
    leftWall.castShadow = true;
    this.scene.add(leftWall);

    // Parede direita baixa com janela panorâmica
    const rightLowWall = new THREE.Mesh(new THREE.BoxGeometry(0.35, 1.3, 13.4), wallMat);
    rightLowWall.position.set(8.15, 0.65, 0);
    rightLowWall.receiveShadow = true;
    this.scene.add(rightLowWall);

    const windowFrame = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.14, 13.4), trimMat);
    windowFrame.position.set(8.15, 1.32, 0);
    this.scene.add(windowFrame);

    // Rodapé escuro
    const backBaseboard = new THREE.Mesh(new THREE.BoxGeometry(16.6, 0.22, 0.42), trimMat);
    backBaseboard.position.set(0, 0.11, -6.48);
    this.scene.add(backBaseboard);

    const leftBaseboard = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 13.4), trimMat);
    leftBaseboard.position.set(-8.12, 0.11, 0);
    this.scene.add(leftBaseboard);

    // Placa ByteCraft Solutions na parede esquerda
    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.95, 3.8),
      new THREE.MeshStandardMaterial({ map: this.createSignTexture(), roughness: 0.4 })
    );
    sign.position.set(-7.94, 3.05, 2.6);
    this.scene.add(sign);

    // Divisória de vidro estilizada separando a Sala de Reunião
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0xaad4ec,
      transparent: true,
      opacity: 0.24,
      roughness: 0.15,
      metalness: 0.1,
    });
    const glassPanel = new THREE.Mesh(new THREE.BoxGeometry(0.08, 3.1, 4.2), glassMat);
    glassPanel.position.set(-1.7, 1.55, -4.3);
    this.scene.add(glassPanel);

    const glassPost = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.2, 0.14), trimMat);
    glassPost.position.set(-1.7, 1.6, -2.2);
    this.scene.add(glassPost);

    // Tapetes delimitando as zonas
    const meetingRug = new THREE.Mesh(
      new THREE.CylinderGeometry(2.55, 2.55, 0.03, 32),
      new THREE.MeshStandardMaterial({ color: 0xdbe6ef, roughness: 0.95 })
    );
    meetingRug.position.set(-4.1, 0.02, -2.0);
    meetingRug.receiveShadow = true;
    this.scene.add(meetingRug);

    const devRug = new THREE.Mesh(
      new THREE.BoxGeometry(4.8, 0.03, 4.2),
      new THREE.MeshStandardMaterial({ color: 0xe6dfd3, roughness: 0.95 })
    );
    devRug.position.set(4.0, 0.02, -1.7);
    devRug.receiveShadow = true;
    this.scene.add(devRug);
  }

  buildMeetingRoom() {
    const station = this.stations.find((s) => s.id === 'meeting');
    const group = new THREE.Group();
    group.position.copy(station.position);

    // Mesa de reunião
    const tableTop = new THREE.Mesh(
      new THREE.CylinderGeometry(1.45, 1.45, 0.12, 24),
      new THREE.MeshStandardMaterial({ color: 0x8c5a3c, roughness: 0.65 })
    );
    tableTop.position.y = 0.85;
    tableTop.castShadow = true;
    tableTop.receiveShadow = true;
    group.add(tableTop);

    const tableLeg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.45, 0.85, 16),
      new THREE.MeshStandardMaterial({ color: 0x2a394a, roughness: 0.6 })
    );
    tableLeg.position.y = 0.42;
    tableLeg.castShadow = true;
    group.add(tableLeg);

    // Chefe Carlos (NPC low-poly atrás da mesa)
    this.bossGroup = this.createNpcCharacter({
      shirtColor: 0x1d5fa7,
      skinColor: 0xe8be9e,
      hairColor: 0x2c2420,
      pantsColor: 0x263241,
    });
    this.bossGroup.position.set(-0.95, 0, -1.25);
    this.bossGroup.rotation.y = 0.65;
    group.add(this.bossGroup);

    // Cadeiras de reunião
    const chairOffsets = [
      [-1.0, -1.3, 0.65],
      [1.2, -1.1, -0.75],
      [-1.2, 1.15, 2.3],
    ];
    for (const [cx, cz, rot] of chairOffsets) {
      const chair = this.createChair(0x3b4d61);
      chair.position.set(cx, 0, cz);
      chair.rotation.y = rot;
      group.add(chair);
    }

    // Maquetes 3D temáticas sobre a mesa de reunião (trocam dinamicamente conforme a fase!)
    this.phaseDioramas = {};

    // Fase 1: Pets do PetShop Patinhas Felizes
    this.petFigurines = new THREE.Group();
    this.petFigurines.position.set(0, 0.94, 0);
    const dog = this.createMiniPet(0xc68642, 'dog');
    dog.position.set(-0.48, 0, 0.15);
    const cat = this.createMiniPet(0x64748b, 'cat');
    cat.position.set(0.05, 0, -0.35);
    const parrot = this.createMiniPet(0x16a34a, 'parrot');
    parrot.position.set(0.48, 0, 0.22);
    this.petNodes = { dog, cat, parrot };
    this.petFigurines.add(dog, cat, parrot);
    group.add(this.petFigurines);
    this.phaseDioramas.fase_1_petshop = this.petFigurines;

    // Fase 2: Terminais de Pagamento (Pix, Cartão, Boleto) — TechNova E-commerce
    const payGroup = new THREE.Group();
    payGroup.position.set(0, 0.94, 0);
    payGroup.visible = false;

    const pixStand = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.34, 0.1),
      new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.4 })
    );
    pixStand.position.set(-0.48, 0.17, 0.12);
    pixStand.castShadow = true;

    const cardTerminal = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.22, 0.24),
      new THREE.MeshStandardMaterial({ color: 0x1d5fa7, roughness: 0.4 })
    );
    cardTerminal.position.set(0.02, 0.12, -0.32);
    cardTerminal.castShadow = true;

    const boletoBlock = new THREE.Mesh(
      new THREE.BoxGeometry(0.34, 0.26, 0.12),
      new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.5 })
    );
    boletoBlock.position.set(0.48, 0.14, 0.18);
    boletoBlock.castShadow = true;

    this.paymentNodes = { pixStand, cardTerminal, boletoBlock };
    payGroup.add(pixStand, cardTerminal, boletoBlock);
    group.add(payGroup);
    this.phaseDioramas.fase_2_pagamentos = payGroup;

    // Fase 3: Clínica Médica Vida+ (cruz médica + 3 pilares de especialidades)
    const clinicGroup = new THREE.Group();
    clinicGroup.position.set(0, 0.94, 0);
    clinicGroup.visible = false;

    const clinicBase = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 0.28, 0.42),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 })
    );
    clinicBase.position.set(0, 0.14, -0.15);
    clinicBase.castShadow = true;

    const crossMat = new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      emissive: 0x991b1b,
      emissiveIntensity: 0.3,
    });
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.28, 0.09), crossMat);
    crossV.position.set(0, 0.42, -0.15);
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.09, 0.09), crossMat);
    crossH.position.set(0, 0.42, -0.15);

    const medPillar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, 0.26, 12),
      new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.5 })
    );
    medPillar.position.set(-0.5, 0.13, 0.24);
    const enfPillar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, 0.26, 12),
      new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.5 })
    );
    enfPillar.position.set(0, 0.13, 0.34);
    const fisioPillar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, 0.26, 12),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.5 })
    );
    fisioPillar.position.set(0.5, 0.13, 0.24);

    this.clinicNodes = { crossV, crossH, medPillar, enfPillar, fisioPillar };
    clinicGroup.add(clinicBase, crossV, crossH, medPillar, enfPillar, fisioPillar);
    group.add(clinicGroup);
    this.phaseDioramas.fase_3_clinica = clinicGroup;

    // Hitbox invisível ampla para clique fácil
    const hitMesh = this.createStationHitbox('meeting', 3.4, 2.6, 3.4);
    hitMesh.position.y = 1.2;
    group.add(hitMesh);

    // Indicador flutuante + anel no piso
    const { beacon, ring } = this.createStationIndicators(station.color, 2.55);
    group.add(beacon, ring);
    station.beacon = beacon;
    station.ring = ring;
    station.meshGroup = group;

    this.scene.add(group);
  }

  createMiniPet(color, kind) {
    const pet = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.65 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.3), mat);
    body.position.y = 0.12;
    body.castShadow = true;
    pet.add(body);

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 0.18), mat);
    head.position.set(0, 0.25, 0.14);
    head.castShadow = true;
    pet.add(head);

    if (kind === 'parrot') {
      const wingMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.5 });
      const beak = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.1, 6), wingMat);
      beak.rotation.x = Math.PI / 2;
      beak.position.set(0, 0.24, 0.26);
      pet.add(beak);
    } else if (kind === 'cat') {
      const earL = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.09, 4), mat);
      earL.position.set(-0.06, 0.36, 0.14);
      const earR = earL.clone();
      earR.position.x = 0.06;
      pet.add(earL, earR);
    } else {
      const earMat = new THREE.MeshStandardMaterial({ color: 0x7c4a21, roughness: 0.7 });
      const earL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.1, 0.06), earMat);
      earL.position.set(-0.1, 0.25, 0.13);
      const earR = earL.clone();
      earR.position.x = 0.1;
      pet.add(earL, earR);
    }

    return pet;
  }

  buildWorkstation() {
    const station = this.stations.find((s) => s.id === 'workstation');
    const group = new THREE.Group();
    group.position.copy(station.position);

    const deskTopMat = new THREE.MeshStandardMaterial({ color: 0xf3efe8, roughness: 0.55 });
    const legMat = new THREE.MeshStandardMaterial({ color: 0x243447, roughness: 0.6 });

    // Tampo da mesa
    const deskTop = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.1, 1.35), deskTopMat);
    deskTop.position.set(0, 0.85, -0.35);
    deskTop.castShadow = true;
    deskTop.receiveShadow = true;
    group.add(deskTop);

    // Pernas da mesa
    for (const lx of [-1.25, 1.25]) {
      for (const lz of [-0.9, 0.2]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.85, 0.09), legMat);
        leg.position.set(lx, 0.425, lz);
        leg.castShadow = true;
        group.add(leg);
      }
    }

    // Monitor principal dinâmico (Canvas2D atualizado conforme progresso!)
    this.monitorCanvas = document.createElement('canvas');
    this.monitorCanvas.width = 512;
    this.monitorCanvas.height = 288;
    this.monitorTexture = new THREE.CanvasTexture(this.monitorCanvas);
    this.monitorTexture.colorSpace = THREE.SRGBColorSpace;

    const bezelMat = new THREE.MeshStandardMaterial({ color: 0x1c2531, roughness: 0.45 });
    const screenMat = new THREE.MeshStandardMaterial({
      map: this.monitorTexture,
      emissiveMap: this.monitorTexture,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.42,
      roughness: 0.3,
    });

    const mainMonitor = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.72, 0.06), bezelMat);
    mainMonitor.position.set(-0.32, 1.38, -0.62);
    mainMonitor.castShadow = true;
    group.add(mainMonitor);

    const mainScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.12, 0.62), screenMat);
    mainScreen.position.set(-0.32, 1.38, -0.585);
    group.add(mainScreen);

    const stand = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.28, 0.1), bezelMat);
    stand.position.set(-0.32, 1.0, -0.64);
    group.add(stand);

    // Monitor secundário inclinado
    const sideMonitor = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.58, 0.06), bezelMat);
    sideMonitor.position.set(0.75, 1.32, -0.45);
    sideMonitor.rotation.y = -0.35;
    sideMonitor.castShadow = true;
    group.add(sideMonitor);

    const sideScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.5), screenMat);
    sideScreen.position.set(0.73, 1.32, -0.415);
    sideScreen.rotation.y = -0.35;
    group.add(sideScreen);

    // Teclado + caneca de café
    const keyboard = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.03, 0.22), bezelMat);
    keyboard.position.set(-0.22, 0.915, -0.1);
    group.add(keyboard);

    const mug = new THREE.Mesh(
      new THREE.CylinderGeometry(0.065, 0.06, 0.14, 12),
      new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.4 })
    );
    mug.position.set(0.55, 0.97, -0.05);
    group.add(mug);

    // Cadeira do desenvolvedor
    const chair = this.createChair(0x1d5fa7);
    chair.position.set(-0.15, 0, 0.75);
    chair.rotation.y = Math.PI;
    group.add(chair);

    // Rack de servidores ao lado da estação (LEDs mudam de âmbar/vermelho para verde por etapa!)
    const rack = new THREE.Mesh(
      new THREE.BoxGeometry(0.85, 2.25, 0.85),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5, metalness: 0.2 })
    );
    rack.position.set(2.05, 1.125, -0.55);
    rack.castShadow = true;
    rack.receiveShadow = true;
    group.add(rack);

    this.serverLedMats = [];
    for (let i = 0; i < 4; i += 1) {
      const ledMat = new THREE.MeshStandardMaterial({
        color: 0xe67e22,
        emissive: 0xe67e22,
        emissiveIntensity: 0.9,
      });
      this.serverLedMats.push(ledMat);
      const ledStrip = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.09, 0.04), ledMat);
      ledStrip.position.set(2.05, 0.62 + i * 0.38, -0.11);
      group.add(ledStrip);
    }

    // Hitbox interativa
    const hitMesh = this.createStationHitbox('workstation', 3.6, 2.4, 2.8);
    hitMesh.position.set(0.2, 1.2, -0.2);
    group.add(hitMesh);

    const { beacon, ring } = this.createStationIndicators(station.color, 2.65);
    group.add(beacon, ring);
    station.beacon = beacon;
    station.ring = ring;
    station.meshGroup = group;

    this.scene.add(group);
  }

  buildUmlBoardStation() {
    const station = this.stations.find((s) => s.id === 'notebook');
    const group = new THREE.Group();
    group.position.copy(station.position);

    // Quadro UML dinâmico na parede
    this.umlBoardCanvas = document.createElement('canvas');
    this.umlBoardCanvas.width = 512;
    this.umlBoardCanvas.height = 300;
    this.umlBoardTexture = new THREE.CanvasTexture(this.umlBoardCanvas);
    this.umlBoardTexture.colorSpace = THREE.SRGBColorSpace;

    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(2.9, 1.75, 0.1),
      new THREE.MeshStandardMaterial({ color: 0x243447, roughness: 0.6 })
    );
    frame.position.set(0, 2.15, -1.55);
    frame.castShadow = true;
    group.add(frame);

    const boardFace = new THREE.Mesh(
      new THREE.PlaneGeometry(2.72, 1.56),
      new THREE.MeshStandardMaterial({ map: this.umlBoardTexture, roughness: 0.5 })
    );
    boardFace.position.set(0, 2.15, -1.49);
    group.add(boardFace);

    // Aparador com caderno do trainee
    const consoleTable = new THREE.Mesh(
      new THREE.BoxGeometry(1.6, 0.78, 0.62),
      new THREE.MeshStandardMaterial({ color: 0xa67c52, roughness: 0.7 })
    );
    consoleTable.position.set(0, 0.39, -1.1);
    consoleTable.castShadow = true;
    consoleTable.receiveShadow = true;
    group.add(consoleTable);

    const notebookProp = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.06, 0.34),
      new THREE.MeshStandardMaterial({ color: 0x15805d, roughness: 0.5 })
    );
    notebookProp.position.set(0, 0.81, -1.1);
    notebookProp.rotation.y = 0.18;
    group.add(notebookProp);

    const hitMesh = this.createStationHitbox('notebook', 3.0, 2.8, 2.0);
    hitMesh.position.set(0, 1.5, -1.0);
    group.add(hitMesh);

    const { beacon, ring } = this.createStationIndicators(station.color, 3.35);
    beacon.position.z = -0.8;
    ring.position.z = -0.4;
    group.add(beacon, ring);
    station.beacon = beacon;
    station.ring = ring;
    station.meshGroup = group;

    this.scene.add(group);
  }

  createAdminTerminalTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 320;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 512, 320);

    // Barra superior índigo (acesso restrito)
    ctx.fillStyle = '#4f46e5';
    ctx.fillRect(0, 0, 512, 54);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 22px monospace';
    ctx.fillText('CENTRAL ADMIN // ACESSO RESTRITO', 20, 35);

    // Subtítulo e indicadores
    ctx.fillStyle = '#a5b4fc';
    ctx.font = '700 26px sans-serif';
    ctx.fillText('Painel de Telemetria', 24, 108);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '18px monospace';
    ctx.fillText('> Cloudflare D1 + KPIs', 24, 154);
    ctx.fillText('> Exportacao: TXT / CSV / JSON', 24, 188);
    ctx.fillText('> Autenticacao: ADMIN_KEY', 24, 222);

    // Rodapé com instrução de interação
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(20, 252, 472, 44);
    ctx.strokeStyle = '#6366f1';
    ctx.lineWidth = 2;
    ctx.strokeRect(20, 252, 472, 44);

    ctx.fillStyle = '#e0e7ff';
    ctx.font = '700 18px monospace';
    ctx.fillText('[E] ou Clique para abrir Painel Admin', 46, 280);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  buildAdminTerminalStation() {
    const station = this.stations.find((s) => s.id === 'admin');
    if (!station) return;

    const group = new THREE.Group();
    group.position.copy(station.position);

    // Tapete técnico escuro delimitando a Central Admin
    const techMat = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 0.03, 2.1),
      new THREE.MeshStandardMaterial({ color: 0x263244, roughness: 0.92 })
    );
    techMat.position.set(0, 0.02, 0);
    techMat.receiveShadow = true;
    group.add(techMat);

    // Grupo do totem/kiosk angulado em direção ao centro do escritório
    const kiosk = new THREE.Group();
    kiosk.rotation.y = -Math.PI / 2 - 0.35;

    const chassisMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.45,
      metalness: 0.25,
    });
    const trimMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.4,
      metalness: 0.35,
    });
    const accentLedMat = new THREE.MeshStandardMaterial({
      color: 0x6366f1,
      emissive: 0x6366f1,
      emissiveIntensity: 0.85,
      roughness: 0.25,
    });

    // Base e corpo principal do totem servidor
    const basePlinth = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.14, 0.88), trimMat);
    basePlinth.position.set(0, 0.07, 0);
    basePlinth.castShadow = true;
    basePlinth.receiveShadow = true;
    kiosk.add(basePlinth);

    const body = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.32, 0.68), chassisMat);
    body.position.set(0, 0.8, 0);
    body.castShadow = true;
    body.receiveShadow = true;
    kiosk.add(body);

    // Frisos de LED índigo laterais/frontais
    for (let i = 0; i < 3; i += 1) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.045, 0.04), accentLedMat);
      strip.position.set(0, 0.42 + i * 0.18, 0.35);
      kiosk.add(strip);
    }

    // Leitor de crachá/chave de acesso na bancada
    const readerPad = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 0.22), trimMat);
    readerPad.position.set(0.26, 1.49, 0.16);
    kiosk.add(readerPad);

    const readerLed = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.03, 0.04),
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x38bdf8,
        emissiveIntensity: 0.9,
      })
    );
    readerLed.position.set(0.26, 1.53, 0.24);
    kiosk.add(readerLed);

    // Monitor elevado do Terminal Admin
    const screenPost = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.38, 0.14), trimMat);
    screenPost.position.set(0, 1.62, -0.06);
    kiosk.add(screenPost);

    const bezel = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.72, 0.07), chassisMat);
    bezel.position.set(0, 1.98, 0.02);
    bezel.rotation.x = -0.14;
    bezel.castShadow = true;
    kiosk.add(bezel);

    const adminScreenTex = this.createAdminTerminalTexture();
    const screenMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1.02, 0.62),
      new THREE.MeshStandardMaterial({
        map: adminScreenTex,
        emissiveMap: adminScreenTex,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: 0.5,
        roughness: 0.25,
      })
    );
    screenMesh.position.set(0, 1.98, 0.06);
    screenMesh.rotation.x = -0.14;
    kiosk.add(screenMesh);

    group.add(kiosk);

    // Hitbox interativa generosa
    const hitMesh = this.createStationHitbox('admin', 2.2, 2.5, 2.2);
    hitMesh.position.set(0, 1.25, 0);
    group.add(hitMesh);

    // Indicadores discretos (beacon um pouco menor e anel técnico)
    const { beacon, ring } = this.createStationIndicators(station.color, 2.8);
    beacon.scale.setScalar(0.72);
    ring.userData.baseScale = 0.75;
    ring.scale.set(0.75, 0.75, 1);
    group.add(beacon, ring);
    station.beacon = beacon;
    station.ring = ring;
    station.meshGroup = group;

    this.scene.add(group);
  }

  buildDecorProps() {
    // Plantas low-poly nos cantos do estúdio
    const plantPositions = [
      [-7.1, -5.4],
      [7.0, -5.4],
      [-7.1, 4.9],
      [7.0, 4.7],
    ];
    for (const [px, pz] of plantPositions) {
      const plant = this.createLowPolyPlant();
      plant.position.set(px, 0, pz);
      this.scene.add(plant);
    }

    // Estante baixa lateral decorativa
    const shelf = new THREE.Mesh(
      new THREE.BoxGeometry(0.65, 1.4, 2.2),
      new THREE.MeshStandardMaterial({ color: 0x8c6239, roughness: 0.75 })
    );
    shelf.position.set(-7.55, 0.7, 2.4);
    shelf.castShadow = true;
    shelf.receiveShadow = true;
    this.scene.add(shelf);
  }

  createLowPolyPlant() {
    const group = new THREE.Group();
    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.24, 0.48, 8),
      new THREE.MeshStandardMaterial({ color: 0xc27852, roughness: 0.8 })
    );
    pot.position.y = 0.24;
    pot.castShadow = true;
    group.add(pot);

    const leafMat = new THREE.MeshStandardMaterial({ color: 0x3b8c66, roughness: 0.75 });
    const foliage1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 0), leafMat);
    foliage1.position.set(0, 0.82, 0);
    foliage1.castShadow = true;
    group.add(foliage1);

    const foliage2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), leafMat);
    foliage2.position.set(0.22, 1.12, 0.1);
    foliage2.castShadow = true;
    group.add(foliage2);

    return group;
  }

  createChair(fabricColor) {
    const chair = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: fabricColor, roughness: 0.7 });
    const legMat = new THREE.MeshStandardMaterial({ color: 0x263241, roughness: 0.5 });

    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.09, 0.55), mat);
    seat.position.y = 0.48;
    seat.castShadow = true;
    chair.add(seat);

    const back = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.58, 0.09), mat);
    back.position.set(0, 0.78, -0.24);
    back.castShadow = true;
    chair.add(back);

    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.24, 0.46, 8), legMat);
    stem.position.y = 0.23;
    chair.add(stem);

    return chair;
  }

  createNpcCharacter({ shirtColor, skinColor, hairColor, pantsColor }) {
    const char = new THREE.Group();

    const legMat = new THREE.MeshStandardMaterial({ color: pantsColor, roughness: 0.8 });
    const shirtMat = new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.65 });
    const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.7 });
    const hairMat = new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.8 });

    const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.52, 0.2), legMat);
    leftLeg.position.set(-0.12, 0.26, 0);
    leftLeg.castShadow = true;

    const rightLeg = leftLeg.clone();
    rightLeg.position.x = 0.12;

    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.62, 0.28), shirtMat);
    torso.position.y = 0.82;
    torso.castShadow = true;

    const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.52, 0.16), shirtMat);
    leftArm.position.set(-0.34, 0.82, 0);
    leftArm.castShadow = true;

    const rightArm = leftArm.clone();
    rightArm.position.x = 0.34;

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.38, 0.38), skinMat);
    head.position.y = 1.35;
    head.castShadow = true;

    const hair = new THREE.Mesh(new THREE.BoxGeometry(0.41, 0.14, 0.41), hairMat);
    hair.position.set(0, 1.54, -0.02);

    char.add(leftLeg, rightLeg, torso, leftArm, rightArm, head, hair);
    char.userData = { leftLeg, rightLeg, leftArm, rightArm };
    return char;
  }

  buildPlayerAvatar() {
    this.player = this.createNpcCharacter({
      shirtColor: 0x15805d,
      skinColor: 0xf1c7a6,
      hairColor: 0x2b221e,
      pantsColor: 0x1e293b,
    });
    // Mochila de trainee estilosa
    const backpack = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.42, 0.16),
      new THREE.MeshStandardMaterial({ color: 0xc26a11, roughness: 0.7 })
    );
    backpack.position.set(0, 0.85, -0.2);
    backpack.castShadow = true;
    this.player.add(backpack);

    this.player.position.set(0, 0, 3.0);
    this.scene.add(this.player);
  }

  buildWalkTargetMarker() {
    const geo = new THREE.RingGeometry(0.22, 0.34, 24);
    const mat = new THREE.MeshBasicMaterial({
      color: 0x1d5fa7,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.75,
    });
    this.walkMarker = new THREE.Mesh(geo, mat);
    this.walkMarker.rotation.x = -Math.PI / 2;
    this.walkMarker.position.y = 0.05;
    this.walkMarker.visible = false;
    this.scene.add(this.walkMarker);
  }

  createStationHitbox(stationId, w, h, d) {
    const hit = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hit.userData.stationId = stationId;
    this.interactiveMeshes.push(hit);
    return hit;
  }

  createStationIndicators(color, beaconY) {
    const beacon = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.24, 0),
      new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: 0.45,
        roughness: 0.25,
      })
    );
    beacon.position.set(0, beaconY, 0);
    beacon.userData.baseY = beaconY;

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(1.55, 1.72, 32),
      new THREE.MeshBasicMaterial({
        color,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.28,
      })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.04;

    return { beacon, ring };
  }

  // ---------------------------------------------------------------------------
  // Feedback visual 3D dinâmico ao progresso da Fase 1
  // ---------------------------------------------------------------------------
  updateProgress(progressState, celebrate = false) {
    this.progressState = { ...this.progressState, ...progressState };
    if (!this.webglAvailable) {
      this.update2DFallbackProgress();
      return;
    }
    this.updateVisualFeedback();
    if (celebrate) {
      this.spawnCelebrationBurst(new THREE.Vector3(3.8, 1.6, -1.8));
    }
  }

  updateVisualFeedback() {
    if (!this.webglAvailable) return;

    const {
      phaseId = 'fase_1_petshop',
      meetingCompleted,
      completedTechnicalCount,
      phaseCompleted,
      completedStages,
    } = this.progressState;

    // 0. Alterna a maquete 3D da mesa de reunião conforme a fase ativa
    if (this.phaseDioramas) {
      for (const [id, diorama] of Object.entries(this.phaseDioramas)) {
        diorama.visible = id === phaseId;
      }
    }

    // 1. Atualiza cor dos LEDs do rack de servidores (4 etapas técnicas)
    const techOrder = ['heranca_classes', 'atributos_metodos', 'encapsulamento', 'refatoracao'];
    this.serverLedMats.forEach((mat, idx) => {
      const done = Boolean(completedStages?.[techOrder[idx]]);
      const col = done ? 0x10b981 : meetingCompleted ? 0xd97706 : 0xdc2626;
      mat.color.setHex(col);
      mat.emissive.setHex(col);
    });

    // 2. Atualiza luz de ambiente da estação de trabalho
    if (phaseCompleted) {
      this.statusPointLight.color.setHex(0x10b981);
      this.statusPointLight.intensity = 2.0;
    } else if (completedTechnicalCount >= 2) {
      this.statusPointLight.color.setHex(0x2563eb);
      this.statusPointLight.intensity = 1.6;
    } else {
      this.statusPointLight.color.setHex(0xe67e22);
      this.statusPointLight.intensity = 1.6;
    }

    // 3. Atualiza tela dos monitores e quadro UML
    this.redrawMonitorCanvas();
    this.redrawUmlBoardCanvas();

    // 4. Atualiza cor dos beacons das estações
    const meetingStation = this.stations.find((s) => s.id === 'meeting');
    if (meetingStation?.beacon) {
      const c = meetingCompleted ? 0x10b981 : 0xd97706;
      meetingStation.beacon.material.color.setHex(c);
      meetingStation.beacon.material.emissive.setHex(c);
      meetingStation.ring.material.color.setHex(c);
    }

    const wsStation = this.stations.find((s) => s.id === 'workstation');
    if (wsStation?.beacon) {
      const c = phaseCompleted ? 0x10b981 : 0x1d5fa7;
      wsStation.beacon.material.color.setHex(c);
      wsStation.beacon.material.emissive.setHex(c);
      wsStation.ring.material.color.setHex(c);
    }
  }

  getPhaseDisplayMeta(phaseId) {
    const map = {
      fase_1_petshop: {
        num: 1,
        ideTitle: 'BYTECRAFT IDE // FASE 1: PETSHOP',
        alertTitle: '⚠ ALERTA: CAOS NO PETSHOP',
        doneLine: 'Animal -> Cachorro/Gato/Papagaio',
        boardTitle: 'CADERNO UML — FASE 1: PETSHOP',
        baseName: 'Animal',
        baseInfo: 'nome, emitirSom()',
        subs: [
          { name: 'Cachorro', detail: 'latir()' },
          { name: 'Gato', detail: 'miar()' },
          { name: 'Papagaio', detail: 'voar()' },
        ],
      },
      fase_2_pagamentos: {
        num: 2,
        ideTitle: 'BYTECRAFT IDE // FASE 2: PAGAMENTOS',
        alertTitle: '⚠ ALERTA: CHECKOUT ACOPLADO',
        doneLine: 'MetodoPagamento -> Pix/Cartao/Boleto',
        boardTitle: 'CADERNO UML — FASE 2: TECHNOVA',
        baseName: 'MetodoPagamento',
        baseInfo: 'valor, processar()',
        subs: [
          { name: 'Pix', detail: 'gerarQrCode()' },
          { name: 'Cartao', detail: 'autorizar()' },
          { name: 'Boleto', detail: 'vencimento()' },
        ],
      },
      fase_3_clinica: {
        num: 3,
        ideTitle: 'BYTECRAFT IDE // FASE 3: CLÍNICA VIDA+',
        alertTitle: '⚠ ALERTA: GOD CLASS NA CLÍNICA',
        doneLine: 'ProfissionalSaude + SOLID (SRP/OCP/DIP)',
        boardTitle: 'CADERNO UML — FASE 3: CLÍNICA VIDA+',
        baseName: 'Profissional',
        baseInfo: 'atendimento(p)',
        subs: [
          { name: 'Medico', detail: 'prescrever()' },
          { name: 'Enfermeiro', detail: 'triagem()' },
          { name: 'Fisio', detail: 'reabilitar()' },
        ],
      },
    };
    return map[phaseId] || map.fase_1_petshop;
  }

  redrawMonitorCanvas() {
    if (!this.monitorCanvas) return;
    const ctx = this.monitorCanvas.getContext('2d');
    const {
      phaseId = 'fase_1_petshop',
      meetingCompleted,
      completedTechnicalCount,
      phaseCompleted,
    } = this.progressState;
    const meta = this.getPhaseDisplayMeta(phaseId);

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 512, 288);

    const accent = phaseCompleted ? '#10b981' : completedTechnicalCount > 0 ? '#3b82f6' : '#f59e0b';
    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, 512, 42);

    ctx.fillStyle = '#0b1120';
    ctx.font = '700 19px monospace';
    ctx.fillText(meta.ideTitle, 16, 28);

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '600 21px monospace';
    if (!meetingCompleted) {
      ctx.fillStyle = '#fbbf24';
      ctx.fillText(meta.alertTitle, 20, 92);
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '18px monospace';
      ctx.fillText('1. Fale com o Chefe na Reunião', 20, 136);
      ctx.fillText('2. Volte aqui para codar POO', 20, 170);
    } else if (phaseCompleted) {
      ctx.fillStyle = '#34d399';
      ctx.fillText(`✔ FASE ${meta.num} ENTREGUE (100%)`, 20, 96);
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '16px monospace';
      ctx.fillText(meta.doneLine, 20, 140);
      ctx.fillText('Encapsulamento: PROTEGIDO', 20, 172);
      ctx.fillText('Arquitetura POO: VALIDADA', 20, 204);
    } else {
      ctx.fillStyle = '#93c5fd';
      ctx.fillText(`FASE ${meta.num} EM ANDAMENTO (${completedTechnicalCount}/4)`, 20, 92);
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '17px monospace';
      ctx.fillText(
        `Modelagem ...... ${this.progressState.completedStages?.heranca_classes ? '[OK]' : '[PENDENTE]'}`,
        20,
        136
      );
      ctx.fillText(
        `Atributos ...... ${this.progressState.completedStages?.atributos_metodos ? '[OK]' : '[PENDENTE]'}`,
        20,
        168
      );
      ctx.fillText(
        `Encapsulamento . ${this.progressState.completedStages?.encapsulamento ? '[OK]' : '[PENDENTE]'}`,
        20,
        200
      );
      ctx.fillText(
        `Refatoração .... ${this.progressState.completedStages?.refatoracao ? '[OK]' : '[PENDENTE]'}`,
        20,
        232
      );
    }

    ctx.fillStyle = '#1e293b';
    ctx.fillRect(20, 254, 472, 16);
    ctx.fillStyle = accent;
    const pct = Math.max(0.08, (completedTechnicalCount + (meetingCompleted ? 1 : 0)) / 5);
    ctx.fillRect(20, 254, Math.round(472 * pct), 16);

    this.monitorTexture.needsUpdate = true;
  }

  redrawUmlBoardCanvas() {
    if (!this.umlBoardCanvas) return;
    const ctx = this.umlBoardCanvas.getContext('2d');
    const st = this.progressState.completedStages || {};
    const meta = this.getPhaseDisplayMeta(this.progressState.phaseId || 'fase_1_petshop');

    ctx.fillStyle = '#faf8f4';
    ctx.fillRect(0, 0, 512, 300);

    ctx.fillStyle = '#17212b';
    ctx.font = '700 18px sans-serif';
    ctx.fillText(meta.boardTitle, 24, 34);

    ctx.strokeStyle = st.heranca_classes ? '#15805d' : '#1d5fa7';
    ctx.lineWidth = 3;
    ctx.strokeRect(156, 54, 200, 74);
    ctx.fillStyle = st.heranca_classes ? '#e6f7f0' : '#eef4fb';
    ctx.fillRect(158, 56, 196, 28);
    ctx.fillStyle = '#17212b';
    ctx.font = '700 16px monospace';
    ctx.fillText(meta.baseName, 174, 76);
    ctx.font = '13px monospace';
    ctx.fillText(st.atributos_metodos ? meta.baseInfo : '? contrato base...', 174, 108);

    ctx.beginPath();
    ctx.moveTo(256, 128);
    ctx.lineTo(256, 158);
    ctx.moveTo(86, 158);
    ctx.lineTo(426, 158);
    ctx.moveTo(86, 158);
    ctx.lineTo(86, 182);
    ctx.moveTo(256, 158);
    ctx.lineTo(256, 182);
    ctx.moveTo(426, 158);
    ctx.lineTo(426, 182);
    ctx.stroke();

    const xs = [18, 188, 358];
    meta.subs.forEach((s, i) => {
      const x = xs[i];
      ctx.strokeRect(x, 182, 136, 78);
      ctx.fillStyle = st.heranca_classes ? '#e6f7f0' : '#f1f5f9';
      ctx.fillRect(x + 2, 184, 132, 26);
      ctx.fillStyle = '#17212b';
      ctx.font = '700 15px monospace';
      ctx.fillText(s.name, x + 12, 202);
      ctx.font = '12px monospace';
      ctx.fillText(st.atributos_metodos ? s.detail : '?', x + 12, 236);
    });

    this.umlBoardTexture.needsUpdate = true;
  }

  spawnCelebrationBurst(origin) {
    if (!this.webglAvailable) return;
    const colors = [0x10b981, 0x3b82f6, 0xf59e0b, 0x34d399];
    for (let i = 0; i < 24; i += 1) {
      const mat = new THREE.MeshBasicMaterial({
        color: colors[i % colors.length],
        transparent: true,
        opacity: 1,
      });
      const mesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.1, 0), mat);
      mesh.position.copy(origin);
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.2 + Math.random() * 2.2;
      this.scene.add(mesh);
      this.particles.push({
        mesh,
        velocity: new THREE.Vector3(
          Math.cos(angle) * speed,
          2.2 + Math.random() * 2.4,
          Math.sin(angle) * speed
        ),
        life: 1.3 + Math.random() * 0.5,
        maxLife: 1.8,
      });
    }
  }

  setHighContrast(enabled) {
    if (!this.webglAvailable) return;
    if (enabled) {
      this.scene.background.setHex(0x111827);
      this.scene.fog.color.setHex(0x111827);
      this.hemiLight.intensity = 1.15;
    } else {
      this.scene.background.setHex(0xe5edf4);
      this.scene.fog.color.setHex(0xe5edf4);
      this.hemiLight.intensity = 0.95;
    }
  }

  pauseInput(paused) {
    this.inputPaused = Boolean(paused);
    if (paused) {
      this.keys.clear();
    }
  }

  focusStation(stationId) {
    const station = this.stations.find((s) => s.id === stationId);
    if (!station) return;
    if (this.webglAvailable) {
      this.walkTarget = station.standPoint.clone();
      this.pendingStationOnArrival = station.id;
      this.walkMarker.position.set(this.walkTarget.x, 0.05, this.walkTarget.z);
      this.walkMarker.visible = true;
    } else {
      this.onInteract(station.id);
    }
  }

  // ---------------------------------------------------------------------------
  // Controles e Raycasting
  // ---------------------------------------------------------------------------
  bindEvents() {
    window.addEventListener('resize', () => this.handleResize());

    window.addEventListener('keydown', (e) => {
      if (this.inputPaused) return;
      const code = e.code;
      if (
        [
          'KeyW',
          'KeyA',
          'KeyS',
          'KeyD',
          'ArrowUp',
          'ArrowDown',
          'ArrowLeft',
          'ArrowRight',
        ].includes(code)
      ) {
        this.keys.add(code);
        this.walkTarget = null;
        this.pendingStationOnArrival = null;
        this.walkMarker.visible = false;
      }
      if (code === 'KeyE' && this.nearestStation) {
        this.onInteract(this.nearestStation.id);
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    });

    const dom = this.renderer.domElement;

    dom.addEventListener('pointermove', (e) => {
      if (this.inputPaused) return;
      this.updatePointer(e);
      this.raycaster.setFromCamera(this.pointer, this.camera);
      const hits = this.raycaster.intersectObjects(this.interactiveMeshes, false);
      const stationId = hits[0]?.object?.userData?.stationId || null;
      this.hoveredStation = stationId;
      dom.style.cursor = stationId ? 'pointer' : 'default';
    });

    dom.addEventListener('click', (e) => {
      if (this.inputPaused) return;
      this.updatePointer(e);
      this.raycaster.setFromCamera(this.pointer, this.camera);

      const stationHits = this.raycaster.intersectObjects(this.interactiveMeshes, false);
      if (stationHits.length > 0) {
        const stationId = stationHits[0].object.userData.stationId;
        const station = this.stations.find((s) => s.id === stationId);
        if (station) {
          const dist = this.player.position.distanceTo(station.position);
          if (dist <= station.interactRadius + 0.8) {
            this.onInteract(station.id);
          } else {
            this.walkTarget = station.standPoint.clone();
            this.pendingStationOnArrival = station.id;
            this.walkMarker.position.set(this.walkTarget.x, 0.05, this.walkTarget.z);
            this.walkMarker.visible = true;
          }
          return;
        }
      }

      // Clique no piso para caminhar
      const floorHits = this.raycaster.intersectObject(this.floorMesh, false);
      if (floorHits.length > 0) {
        const p = floorHits[0].point;
        const clampedX = Math.max(this.bounds.minX, Math.min(this.bounds.maxX, p.x));
        const clampedZ = Math.max(this.bounds.minZ, Math.min(this.bounds.maxZ, p.z));
        this.walkTarget = new THREE.Vector3(clampedX, 0, clampedZ);
        this.pendingStationOnArrival = null;
        this.walkMarker.position.set(clampedX, 0.05, clampedZ);
        this.walkMarker.visible = true;
      }
    });

    dom.addEventListener(
      'wheel',
      (e) => {
        if (this.inputPaused) return;
        this.cameraZoom = Math.max(0.75, Math.min(1.35, this.cameraZoom + e.deltaY * 0.0007));
      },
      { passive: true }
    );
  }

  updatePointer(event) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  }

  handleResize() {
    if (!this.webglAvailable || !this.renderer) return;
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  animate() {
    if (!this.webglAvailable) return;
    requestAnimationFrame(() => this.animate());

    const dt = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.getElapsedTime();

    this.updatePlayerMovement(dt, elapsed);
    this.updateAmbientAnimations(dt, elapsed);
    this.updateProximity();

    // Suavização da câmera acompanhando o trainee
    const desiredCamPos = new THREE.Vector3(
      this.player.position.x * 0.55 + this.cameraOffset.x * this.cameraZoom,
      this.cameraOffset.y * this.cameraZoom,
      this.player.position.z * 0.45 + this.cameraOffset.z * this.cameraZoom
    );
    this.camera.position.lerp(desiredCamPos, 1 - Math.exp(-5.5 * dt));
    this.camera.lookAt(this.player.position.x * 0.45, 0.75, this.player.position.z * 0.35 - 1.1);

    this.renderer.render(this.scene, this.camera);
  }

  updatePlayerMovement(dt, elapsed) {
    const moveVec = new THREE.Vector3();

    if (!this.inputPaused) {
      if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) moveVec.z -= 1;
      if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) moveVec.z += 1;
      if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) moveVec.x -= 1;
      if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) moveVec.x += 1;
    }

    let isMoving = false;
    const speed = 4.6;

    if (moveVec.lengthSq() > 0) {
      moveVec.normalize();
      this.player.position.x += moveVec.x * speed * dt;
      this.player.position.z += moveVec.z * speed * dt;
      const targetAngle = Math.atan2(moveVec.x, moveVec.z);
      this.player.rotation.y = lerpAngle(this.player.rotation.y, targetAngle, 12 * dt);
      isMoving = true;
    } else if (this.walkTarget) {
      const toTarget = new THREE.Vector3().subVectors(this.walkTarget, this.player.position);
      toTarget.y = 0;
      const dist = toTarget.length();
      if (dist > 0.16) {
        toTarget.normalize();
        const step = Math.min(dist, speed * dt);
        this.player.position.addScaledVector(toTarget, step);
        const targetAngle = Math.atan2(toTarget.x, toTarget.z);
        this.player.rotation.y = lerpAngle(this.player.rotation.y, targetAngle, 12 * dt);
        isMoving = true;
      } else {
        const arrivalStation = this.pendingStationOnArrival;
        this.walkTarget = null;
        this.pendingStationOnArrival = null;
        this.walkMarker.visible = false;
        if (arrivalStation && !this.inputPaused) {
          this.onInteract(arrivalStation);
        }
      }
    }

    // Restrição às fronteiras do escritório
    this.player.position.x = Math.max(
      this.bounds.minX,
      Math.min(this.bounds.maxX, this.player.position.x)
    );
    this.player.position.z = Math.max(
      this.bounds.minZ,
      Math.min(this.bounds.maxZ, this.player.position.z)
    );

    // Animação simples de caminhada nos membros do avatar
    const { leftLeg, rightLeg, leftArm, rightArm } = this.player.userData;
    if (isMoving) {
      const swing = Math.sin(elapsed * 11) * 0.55;
      leftLeg.rotation.x = swing;
      rightLeg.rotation.x = -swing;
      leftArm.rotation.x = -swing * 0.7;
      rightArm.rotation.x = swing * 0.7;
      this.player.position.y = Math.abs(Math.sin(elapsed * 11)) * 0.06;
    } else {
      leftLeg.rotation.x *= 0.82;
      rightLeg.rotation.x *= 0.82;
      leftArm.rotation.x *= 0.82;
      rightArm.rotation.x *= 0.82;
      this.player.position.y *= 0.8;
    }
  }

  updateAmbientAnimations(dt, elapsed) {
    // Beacons flutuantes e destaque de hover/proximidade
    for (const st of this.stations) {
      if (st.beacon) {
        st.beacon.position.y =
          st.beacon.userData.baseY + Math.sin(elapsed * 2.6 + st.position.x) * 0.14;
        st.beacon.rotation.y = elapsed * 1.4;
      }
      if (st.ring) {
        const active = this.nearestStation?.id === st.id || this.hoveredStation === st.id;
        st.ring.material.opacity = active ? 0.68 : 0.24;
        const baseScale = st.ring.userData.baseScale || 1.0;
        const scale = baseScale * (active ? 1.06 + Math.sin(elapsed * 5) * 0.04 : 1.0);
        st.ring.scale.set(scale, scale, 1);
      }
    }

    // Chefe Carlos faz leve movimento ocioso
    if (this.bossGroup) {
      this.bossGroup.position.y = Math.sin(elapsed * 2.0) * 0.02;
    }

    // Maquetes temáticas na mesa: reagem ao progresso de cada fase!
    const organized = this.progressState.completedTechnicalCount >= 2;
    if (this.petNodes && this.phaseDioramas?.fase_1_petshop?.visible) {
      const chaosFactor = organized ? 0 : 1;
      this.petNodes.dog.rotation.y = organized ? 0.2 : Math.sin(elapsed * 2.2) * 0.8;
      this.petNodes.cat.rotation.y = organized ? 0 : Math.cos(elapsed * 2.5) * 0.9;
      this.petNodes.parrot.position.y = organized
        ? 0.05 + Math.sin(elapsed * 3) * 0.04
        : Math.abs(Math.sin(elapsed * 4.5)) * 0.22 * chaosFactor;
    }
    if (this.paymentNodes && this.phaseDioramas?.fase_2_pagamentos?.visible) {
      this.paymentNodes.pixStand.rotation.y = organized ? 0 : Math.sin(elapsed * 2.6) * 0.6;
      this.paymentNodes.cardTerminal.position.y =
        0.12 + (organized ? 0.03 : Math.abs(Math.sin(elapsed * 3.2)) * 0.12);
      this.paymentNodes.boletoBlock.rotation.y = organized ? 0 : Math.cos(elapsed * 2.4) * 0.6;
    }
    if (this.clinicNodes && this.phaseDioramas?.fase_3_clinica?.visible) {
      const pulse = 1 + Math.sin(elapsed * (organized ? 2.2 : 5.0)) * 0.07;
      this.clinicNodes.crossV.scale.set(pulse, pulse, 1);
      this.clinicNodes.crossH.scale.set(pulse, pulse, 1);
      this.clinicNodes.medPillar.position.y =
        0.13 + Math.sin(elapsed * 2.4) * (organized ? 0.02 : 0.08);
      this.clinicNodes.enfPillar.position.y =
        0.13 + Math.sin(elapsed * 2.4 + 1.2) * (organized ? 0.02 : 0.08);
      this.clinicNodes.fisioPillar.position.y =
        0.13 + Math.sin(elapsed * 2.4 + 2.4) * (organized ? 0.02 : 0.08);
    }

    // Partículas de celebração
    for (let i = this.particles.length - 1; i >= 0; i -= 1) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.scene.remove(p.mesh);
        p.mesh.geometry.dispose();
        p.mesh.material.dispose();
        this.particles.splice(i, 1);
        continue;
      }
      p.velocity.y -= 5.5 * dt;
      p.mesh.position.addScaledVector(p.velocity, dt);
      p.mesh.rotation.x += 4 * dt;
      p.mesh.rotation.y += 3 * dt;
      p.mesh.material.opacity = Math.max(0, p.life / p.maxLife);
    }
  }

  updateProximity() {
    let closest = null;
    let closestDist = Infinity;
    for (const st of this.stations) {
      const dist = this.player.position.distanceTo(st.position);
      if (dist <= st.interactRadius && dist < closestDist) {
        closest = st;
        closestDist = dist;
      }
    }

    if ((closest?.id || null) !== (this.nearestStation?.id || null)) {
      this.nearestStation = closest;
      this.onProximityChange(
        closest ? { id: closest.id, label: closest.label, actionHint: closest.actionHint } : null
      );
    }
  }

  // ---------------------------------------------------------------------------
  // Fallback 2D interativo caso WebGL não esteja disponível
  // ---------------------------------------------------------------------------
  render2DFallback() {
    this.container.innerHTML = `
      <div class="scene-fallback" role="region" aria-label="Mapa interativo do escritório ByteCraft Solutions">
        <div class="scene-fallback-card">
          <p class="scene-fallback-kicker">Modo Planta Baixa Interativa (WebGL indisponível neste dispositivo)</p>
          <h2>Escritório ByteCraft Solutions</h2>
          <p id="fallback-phase-desc">Clique em qualquer estação abaixo para explorar os projetos de POO.</p>
          <div class="scene-fallback-grid">
            <button type="button" class="fallback-station" data-station="meeting">
              <span class="fallback-icon">🗣️</span>
              <strong>Sala de Reunião</strong>
              <small>Conversar com o Chefe Carlos e o cliente da fase</small>
            </button>
            <button type="button" class="fallback-station" data-station="workstation">
              <span class="fallback-icon">💻</span>
              <strong>Estação de Trabalho</strong>
              <small>Abrir Terminal de POO (4 etapas)</small>
            </button>
            <button type="button" class="fallback-station" data-station="notebook">
              <span class="fallback-icon">📘</span>
              <strong>Quadro UML / Caderno</strong>
              <small>Briefing, diagrama UML e dicas graduais</small>
            </button>
            <button type="button" class="fallback-station fallback-station-admin" data-station="admin">
              <span class="fallback-icon">🔐</span>
              <strong>Central Admin (Telemetria)</strong>
              <small>Acesso restrito com ADMIN_KEY (Alt + Shift + P)</small>
            </button>
          </div>
        </div>
      </div>
    `;

    this.container.querySelectorAll('.fallback-station').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.onInteract(btn.dataset.station);
      });
    });
  }

  update2DFallbackProgress() {
    const wsBtn = this.container.querySelector('[data-station="workstation"] small');
    const meta = this.getPhaseDisplayMeta(this.progressState.phaseId || 'fase_1_petshop');
    const desc = this.container.querySelector('#fallback-phase-desc');
    if (desc) {
      desc.textContent = `Projeto ativo: ${meta.ideTitle.replace('BYTECRAFT IDE // ', '')}. Clique em qualquer estação abaixo.`;
    }
    if (wsBtn) {
      wsBtn.textContent = `Terminal de POO — ${this.progressState.completedTechnicalCount || 0}/4 etapas concluídas`;
    }
  }
}

function lerpAngle(current, target, t) {
  let diff = ((target - current + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * Math.min(1, t);
}
