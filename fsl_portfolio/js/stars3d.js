window.addEventListener('load', function() {
  const canvas = document.getElementById('canvas-3d-stars');
  if (!canvas || !window.THREE) return;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.z = 22;

  const renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    alpha: true,
    antialias: true
  });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  // Balanced lighting to keep stars matte and non-glare
  const ambientLight = new THREE.AmbientLight(0xffffff, 1.15);
  scene.add(ambientLight);

  const dirLight1 = new THREE.DirectionalLight(0xffffff, 0.65);
  dirLight1.position.set(12, 18, 15);
  scene.add(dirLight1);

  const dirLight2 = new THREE.DirectionalLight(0xE27D71, 0.35);
  dirLight2.position.set(-15, -10, -5);
  scene.add(dirLight2);

  // Star shape generator
  function createStarShape(outerRadius, innerRadius, points) {
    const shape = new THREE.Shape();
    for (let i = 0; i < points * 2; i++) {
      const r = (i % 2 === 0) ? outerRadius : innerRadius;
      const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    shape.closePath();
    return shape;
  }

  const starShape = createStarShape(1.4, 0.65, 5);
  const extrudeSettings = {
    depth: 0.5,
    bevelEnabled: true,
    bevelSegments: 4,
    steps: 1,
    bevelSize: 0.18,
    bevelThickness: 0.25
  };

  const starGeometry = new THREE.ExtrudeGeometry(starShape, extrudeSettings);
  starGeometry.center();

  // Matte finish materials (Rosa Antico e Verde Salvia opachi)
  const materials = [
    new THREE.MeshStandardMaterial({ color: 0xC8837B, roughness: 0.7, metalness: 0.1 }), // Rosa Antico
    new THREE.MeshStandardMaterial({ color: 0x709775, roughness: 0.7, metalness: 0.1 }), // Verde Salvia
    new THREE.MeshStandardMaterial({ color: 0xC8837B, roughness: 0.7, metalness: 0.1 }), // Rosa Antico
    new THREE.MeshStandardMaterial({ color: 0x709775, roughness: 0.7, metalness: 0.1 }), // Verde Salvia
    new THREE.MeshStandardMaterial({ color: 0xC8837B, roughness: 0.7, metalness: 0.1 })  // Rosa Antico
  ];

  const starConfigs = [
    { x: -13.2, y: 7.2, z: 0, scale: 1.15, rotSpeedX: 0.011, rotSpeedY: 0.016, matIndex: 0, scrollFactor: 0.007 },
    { x: 13.5, y: 4.8, z: -1, scale: 1.3, rotSpeedX: 0.013, rotSpeedY: -0.011, matIndex: 1, scrollFactor: -0.008 },
    { x: -13.8, y: -2.2, z: -2, scale: 1.0, rotSpeedX: -0.009, rotSpeedY: 0.014, matIndex: 2, scrollFactor: 0.009 },
    { x: 13.6, y: -8.8, z: -1, scale: 1.25, rotSpeedX: 0.012, rotSpeedY: 0.010, matIndex: 3, scrollFactor: -0.006 },
    { x: -12.8, y: -12.2, z: -2, scale: 0.9, rotSpeedX: 0.016, rotSpeedY: -0.014, matIndex: 4, scrollFactor: 0.008 }
  ];

  const starMeshes = [];

  starConfigs.forEach(cfg => {
    const mesh = new THREE.Mesh(starGeometry, materials[cfg.matIndex]);
    mesh.position.set(cfg.x, cfg.y, cfg.z);
    mesh.scale.set(cfg.scale, cfg.scale, cfg.scale);
    mesh.rotation.x = Math.random() * Math.PI;
    mesh.rotation.y = Math.random() * Math.PI;
    mesh.userData = cfg;
    scene.add(mesh);
    starMeshes.push(mesh);
  });

  let targetScrollY = 0;
  let currentScrollY = 0;

  window.addEventListener('scroll', () => {
    targetScrollY = window.scrollY;
  }, { passive: true });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);

    const isMobile = window.innerWidth < 992;
    starMeshes.forEach(mesh => {
      mesh.visible = !isMobile;
    });
  });

  if (window.innerWidth < 992) {
    starMeshes.forEach(mesh => mesh.visible = false);
  }

  let clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);

    // Bypasses 3D calculations when modal is displayed
    if (typeof isWebGLPaused !== 'undefined' && isWebGLPaused) return;

    currentScrollY += (targetScrollY - currentScrollY) * 0.08;

    starMeshes.forEach(mesh => {
      const cfg = mesh.userData;
      mesh.rotation.x += cfg.rotSpeedX;
      mesh.rotation.y += cfg.rotSpeedY;
      mesh.rotation.z = currentScrollY * cfg.scrollFactor;
      mesh.position.y = cfg.y + Math.sin(clock.getElapsedTime() * 1.5 + cfg.x) * 0.35 + (currentScrollY * 0.003);
    });

    renderer.render(scene, camera);
  }

  animate();
});