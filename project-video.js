// Project cards with a video: it loops while you hover, and rests on its first frame.
for (const card of document.querySelectorAll('.project')) {
  const video = card.querySelector('video');
  if (!video) continue;
  card.addEventListener('mouseenter', () => video.play().catch(() => {}));
  card.addEventListener('mouseleave', () => {
    video.pause();
    video.currentTime = 0;
  });
}
