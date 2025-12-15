/* =====================================================
   SIMULAÇÃO GRÁFICA
   Transformações Afins + Iluminação de Phong
   Movimento equilibrado entre Seções A e B
===================================================== */

// ============================
// 1. CENA, CÂMERA E RENDERER
// ============================

// Criação da cena principal
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x020617);

// Câmera em perspectiva para visualização 3D
const camera = new THREE.PerspectiveCamera(
  60,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
camera.position.set(0, 0, 24);

// Renderer WebGL responsável pelo desenho da cena
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(window.devicePixelRatio);
renderer.setSize(window.innerWidth * 0.7, window.innerHeight * 0.85);

// Adiciona o canvas ao HTML
document
  .getElementById("scene-container")
  .appendChild(renderer.domElement);

// ============================
// 2. ILUMINAÇÃO GLOBAL
// ============================

// Luz ambiente base da cena
const ambientLight = new THREE.AmbientLight(0xffffff, 0.35);
scene.add(ambientLight);

// Luz pontual para efeito difuso e especular
const pointLight = new THREE.PointLight(0xffffff, 1.3, 120);
pointLight.position.set(15, 15, 25);
scene.add(pointLight);

// ============================
// 3. DIMENSÕES DO CAMPO VISUAL
// ============================

// Dimensões usadas como referência de limites
const SCENE_WIDTH = 30;
const SCENE_HEIGHT = 18;

// ============================
// 4. SEÇÕES A E B
// ============================

// Geometria base das zonas visuais
const zoneGeometry = new THREE.PlaneGeometry(
  SCENE_WIDTH / 2,
  SCENE_HEIGHT
);

// Seção A (área iluminada)
const sectionA = new THREE.Mesh(
  zoneGeometry,
  new THREE.MeshBasicMaterial({
    color: 0x22c55e,
    transparent: true,
    opacity: 0.2
  })
);
sectionA.position.set(-SCENE_WIDTH / 4, 0, -2);
scene.add(sectionA);

// Seção B (área sombreada)
const sectionB = new THREE.Mesh(
  zoneGeometry,
  new THREE.MeshBasicMaterial({
    color: 0xef4444,
    transparent: true,
    opacity: 0.2
  })
);
sectionB.position.set(SCENE_WIDTH / 4, 0, -2);
scene.add(sectionB);

// ============================
// 5. OBJETO X
// ============================

// Geometria do objeto principal
const objectGeometry = new THREE.BoxGeometry(2.2, 2.2, 2.2);

// Material Phong para permitir iluminação
const objectMaterial = new THREE.MeshPhongMaterial({
  color: 0x3b82f6,
  shininess: 30,
  specular: 0xffffff
});

// Criação do objeto X
const objectX = new THREE.Mesh(objectGeometry, objectMaterial);
scene.add(objectX);

// ============================
// 6. PARÂMETROS DE MOVIMENTO
// ============================

// Variável de tempo para animação
let time = 0;

// Velocidade vertical inicial aleatória
let verticalSpeed = (Math.random() - 0.5) * 0.06;

// ============================
// 7. FUNÇÕES DE ZONA
// ============================

// Verifica se o objeto está na Seção A
function isInSectionA(object) {
  return object.position.x < 0;
}

// Verifica se o objeto está na Seção B
function isInSectionB(object) {
  return object.position.x >= 0;
}

// ============================
// 8. TELETRANSPORTE EQUILIBRADO
// ============================

// Reposiciona o objeto ao sair da área visível
function teleportIfOut(object) {
  if (
    Math.abs(object.position.x) > SCENE_WIDTH / 2 ||
    Math.abs(object.position.y) > SCENE_HEIGHT / 2
  ) {
    // Sorteia aleatoriamente A ou B
    const side = Math.random() < 0.5 ? -1 : 1;

    object.position.set(
      side * Math.random() * (SCENE_WIDTH / 4),
      (Math.random() - 0.5) * SCENE_HEIGHT,
      0
    );
  }
}

// ============================
// 9. LOOP DE ANIMAÇÃO
// ============================

function animate() {
  requestAnimationFrame(animate);
  time += 0.01;

  // ---------- TRANSLAÇÃO ----------
  // Movimento horizontal oscilatório
  objectX.position.x = Math.sin(time) * (SCENE_WIDTH / 2.4);

  // Movimento vertical contínuo
  objectX.position.y += verticalSpeed;
  if (Math.abs(objectX.position.y) > SCENE_HEIGHT / 2) {
    verticalSpeed *= -1;
  }

  // ---------- ROTAÇÃO ----------
  // Rotação contínua do objeto
  objectX.rotation.x += 0.01;
  objectX.rotation.y += 0.015;

  // ---------- ESCALA ----------
  // Variação de escala para simular profundidade
  const scale = 1 + Math.sin(time * 2) * 0.3;
  objectX.scale.set(scale, scale, scale);

  // ==============================
  // ILUMINAÇÃO POR ZONA
  // ==============================

  if (isInSectionA(objectX)) {
    // Seção A — iluminação intensa
    objectMaterial.color.set(0xfacc15);
    objectMaterial.shininess = 140;
    ambientLight.intensity = 0.55;
    pointLight.intensity = 1.8;

  } else if (isInSectionB(objectX)) {
    // Seção B — iluminação reduzida
    objectMaterial.color.set(0x1f2933);
    objectMaterial.shininess = 6;
    ambientLight.intensity = 0.18;
    pointLight.intensity = 0.45;
  }

  // ---------- TELETRANSPORTE ----------
  teleportIfOut(objectX);

  // Renderização final da cena
  renderer.render(scene, camera);
}

// Inicia a animação
animate();

// ============================
// 10. AJUSTE DE TELA (RESIZE)
// ============================

// Atualiza câmera e renderer ao redimensionar a janela
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();

  renderer.setSize(
    window.innerWidth * 0.7,
    window.innerHeight * 0.85
  );
});
