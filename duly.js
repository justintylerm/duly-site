const releaseBanner = document.querySelector('.release-banner');
const releaseNotes = document.querySelector('#release-notes');

releaseBanner.addEventListener('click', event => {
    if (!releaseNotes.showModal || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    releaseNotes.showModal();
});

releaseNotes.addEventListener('click', event => {
    if (event.target !== releaseNotes) return;
    const bounds = releaseNotes.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) {
        releaseNotes.close();
    }
});

const video = document.querySelector('.demo-video');
const playback = document.querySelector('.demo-toggle');
const playbackLabel = playback.querySelector('span');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const sources = video.querySelectorAll('source');
const connection = navigator.connection;
let demoInView = false;

function syncPlaybackControl() {
    playbackLabel.textContent = video.paused ? 'Play demo' : 'Pause demo';
    playback.classList.toggle('is-playing', !video.paused);
}

function playDemo() {
    if (!sources[0].hasAttribute('src')) {
        const phone = window.matchMedia('(max-width: 767px)').matches;
        for (const source of sources) {
            source.src = phone ? source.dataset.phoneSrc : source.dataset.src;
        }
        video.load();
    }
    video.play().catch(syncPlaybackControl);
}

function maybeAutoplay() {
    if (!demoInView || document.readyState !== 'complete' || document.hidden) return;
    if (reducedMotion.matches || connection?.saveData || ['slow-2g', '2g', '3g'].includes(connection?.effectiveType)) return;
    // Once playback has been requested, leave subsequent play/pause choices to the visitor.
    if (!sources[0].hasAttribute('src')) playDemo();
}

playback.hidden = false;
video.addEventListener('play', syncPlaybackControl);
video.addEventListener('pause', syncPlaybackControl);
playback.addEventListener('click', () => {
    if (video.paused) playDemo();
    else video.pause();
});
reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) video.pause();
    else maybeAutoplay();
});
if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
        demoInView = entry.isIntersecting && entry.intersectionRatio >= 0.1;
        maybeAutoplay();
    }, { threshold: 0.1 });
    observer.observe(video);
}
window.addEventListener('load', maybeAutoplay, { once: true });
document.addEventListener('visibilitychange', maybeAutoplay);
connection?.addEventListener('change', maybeAutoplay);

async function syncRelease() {
    try {
        const response = await fetch('https://api.github.com/repos/justintylerm/duly/releases/latest');
        if (!response.ok) return;

        const release = await response.json();
        const version = release.tag_name.replace(/^v/, '');
        const installer = release.assets.find(asset =>
            asset.name === `Duly-${version}.dmg` && asset.state === 'uploaded'
        );
        if (!installer) return;

        document.querySelector('.download').href = installer.browser_download_url;
    } catch {
        // Keep the bundled installer link when the lookup fails.
    }
}
syncRelease();
