/* ===== 설정 ===== */
const LOADING_TIME = 1800;   // CSS의 load-progress 애니메이션(1.8s)과 같게 유지

const wrap = document.getElementById('wrap');
const mainScreen = document.getElementById('home');
const cards = [...document.querySelectorAll('.project-card')];
const projectTitle = document.querySelector('.project-title');
const menuLinks = [...document.querySelectorAll('.main-menu a')];

let loadingTimer;
let screenTransitionTimer;
let currentIndex = 0;        // 처음에 가운데 오는 카드 (ORB LENS)

/* ===== 1920x1080 화면 크기에 맞춰 스케일 ===== */
function fitScreen() {
  const scale = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
  wrap.style.transform = `translate(-50%, -50%) scale(${scale})`;
}

/* ===== 현재 페이지 메뉴 표시 ===== */
function updateMenuState(screenId) {
  const menuId = screenId.startsWith('project-') ? 'project' : screenId;

  menuLinks.forEach(link => {
    const isCurrent = link.dataset.goto === menuId;
    link.classList.toggle('is-current', isCurrent);
    link.setAttribute('aria-current', isCurrent ? 'page' : 'false');
    link.setAttribute('aria-disabled', String(isCurrent));
  });
}

/* ===== 화면 전환 ===== */
function showScreen(id) {
  const nextScreen = document.getElementById(id);
  if (!nextScreen) return;

  const currentScreen = document.querySelector('.screen.active');
  if (currentScreen === nextScreen) return;

  clearTimeout(screenTransitionTimer);
  document.querySelectorAll('.screen.is-leaving').forEach(screen => {
    screen.classList.remove('is-leaving');
  });

  nextScreen.classList.remove('is-leaving');
  nextScreen.classList.add('active');
  updateMenuState(id);

  if (!currentScreen) return;

  currentScreen.classList.remove('active');
  currentScreen.classList.add('is-leaving');

  screenTransitionTimer = setTimeout(() => {
    currentScreen.classList.remove('is-leaving');
  }, 500);
}

/* ===== 메인 메뉴: 로딩 후 이동 ===== */
function startLoading(targetId) {
  if (wrap.classList.contains('is-loading')) return;   // 중복 클릭 방지

  wrap.classList.add('is-loading');
  mainScreen.classList.add('is-loading');

  clearTimeout(loadingTimer);
  loadingTimer = setTimeout(() => {
    wrap.classList.remove('is-loading');
    mainScreen.classList.remove('is-loading');
    showScreen(targetId);
  }, LOADING_TIME);
}

/* ===== 프로젝트 카드 캐러셀 ===== */
function updateCarousel() {
  const positions = ['is-active', 'is-next', 'is-far', 'is-prev'];

  cards.forEach((card, index) => {
    const offset = (index - currentIndex + cards.length) % cards.length;
    card.classList.remove(...positions);
    card.classList.add(positions[offset]);
  });

  projectTitle.textContent = cards[currentIndex].dataset.title;
}

function moveProject(direction) {
  currentIndex = (currentIndex + direction + cards.length) % cards.length;
  updateCarousel();
}

/* ===== 이벤트 ===== */
window.addEventListener('resize', fitScreen);

// 첫 화면에서는 로딩 후 이동, 다른 화면에서는 즉시 이동
menuLinks.forEach(link => {
  link.addEventListener('click', event => {
    event.preventDefault();

    if (link.classList.contains('is-current')) return;

    if (mainScreen.classList.contains('active')) {
      startLoading(link.dataset.goto);
    } else {
      showScreen(link.dataset.goto);
    }
  });
});

// 프로젝트 카드: 옆 카드는 가운데로, 가운데 카드는 상세 화면으로
cards.forEach((card, index) => {
  card.addEventListener('click', () => {
    if (index === currentIndex) {
      showScreen(card.dataset.goto);
    } else {
      currentIndex = index;
      updateCarousel();
    }
  });
});

// 이전 / 다음 화살표
document.querySelectorAll('[data-move]').forEach(button => {
  button.addEventListener('click', () => moveProject(Number(button.dataset.move)));
});

// back-btn
document.querySelectorAll('.back-btn').forEach(button => {
  button.addEventListener('click', () => showScreen(button.dataset.goto));
});

/* ===== 시작 ===== */
fitScreen();
updateCarousel();
updateMenuState('home');

/* ===== 커서 링 (터치 기기에서는 실행 안 함) ===== */
const isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches;

if (!isTouch) {
  const cursorRing = document.querySelector('.cursor-ring');

  let mouseX = 0, mouseY = 0;   // 실제 마우스 위치
  let ringX = 0, ringY = 0;     // 링 위치 (천천히 따라옴)
  let firstMove = true;         // 첫 움직임 확인용

  window.addEventListener('mousemove', e => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    if (firstMove) {            // 처음 한 번만 링을 마우스 위치로 바로 이동
      ringX = mouseX;
      ringY = mouseY;
      firstMove = false;
    }
    cursorRing.style.opacity = 1;
  });

  // 창 밖으로 나가면 숨김
  document.addEventListener('mouseleave', () => { cursorRing.style.opacity = 0; });

  // 버튼 / 링크 위에서 커지기
  document.addEventListener('mouseover', e => {
    cursorRing.classList.toggle('is-hover', !!e.target.closest('a, button'));
  });

  // 클릭 효과
  window.addEventListener('mousedown', () => cursorRing.classList.add('is-down'));
  window.addEventListener('mouseup',   () => cursorRing.classList.remove('is-down'));

  // 부드럽게 따라오기 (0.2 = 따라오는 속도, 클수록 빠름)
  function animateRing() {
    ringX += (mouseX - ringX) * 0.2;
    ringY += (mouseY - ringY) * 0.2;
    cursorRing.style.transform =
      `translate(${ringX}px, ${ringY}px) translate(-50%, -50%)`;
    requestAnimationFrame(animateRing);
  }
  animateRing();
}