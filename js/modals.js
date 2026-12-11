let isWebGLPaused = false;
let activeModalId = null;

function openModal(id) {
  const modal = document.getElementById(id);
  if (!modal) return;

  activeModalId = id;
  modal.classList.add('active');
  document.body.style.overflow = 'hidden'; // Lock body scroll
  
  // ZERO-FREEZE ARCHITECTURE: Instantly freeze 3D calculations when modal opens
  isWebGLPaused = true;

  // Reset spotlight gallery scroll to image 1
  const viewport = modal.querySelector('.spotlight-viewport');
  if (viewport) {
    viewport.scrollLeft = 0;
    updateSpotlightCounter(id);
  }
}

function closeModal(id) {
  const modal = document.getElementById(id || activeModalId);
  if (!modal) return;

  modal.classList.remove('active');
  document.body.style.overflow = ''; // Unlock body scroll
  activeModalId = null;

  // Resume 3D WebGL loop
  isWebGLPaused = false;
}

function handleBackdropClick(event, id) {
  if (event.target.classList.contains('custom-modal-overlay')) {
    closeModal(id);
  }
}

function navigateSpotlight(modalId, direction) {
  const modal = document.getElementById(modalId);
  if (!modal) return;
  const viewport = modal.querySelector('.spotlight-viewport');
  if (!viewport) return;

  const slideWidth = viewport.clientWidth;
  viewport.scrollBy({ left: direction * slideWidth, behavior: 'smooth' });
}

function updateSpotlightCounter(modalId) {
  const modal = document.getElementById(modalId);
  if (!modal) return;
  const viewport = modal.querySelector('.spotlight-viewport');
  const counter = document.getElementById('counter-' + modalId);
  if (!viewport || !counter) return;

  const slideWidth = viewport.clientWidth || 1;
  const totalSlides = viewport.querySelectorAll('.spotlight-slide').length;
  const currentIndex = Math.min(Math.max(Math.round(viewport.scrollLeft / slideWidth) + 1, 1), totalSlides);

  counter.textContent = currentIndex + ' / ' + totalSlides;
}

// Keyboard Arrow Keys & ESC listener
window.addEventListener('keydown', (e) => {
  if (!activeModalId) return;

  if (e.key === 'Escape') {
    closeModal(activeModalId);
  } else if (e.key === 'ArrowLeft') {
    navigateSpotlight(activeModalId, -1);
  } else if (e.key === 'ArrowRight') {
    navigateSpotlight(activeModalId, 1);
  }
});