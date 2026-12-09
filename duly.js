const video = document.querySelector('.demo-video');
const playback = document.querySelector('.demo-toggle');
const playbackLabel = playback.querySelector('span');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function syncPlaybackControl() {
    playbackLabel.textContent = video.paused ? 'Play demo' : 'Pause demo';
    playback.classList.toggle('is-playing', !video.paused);
}

function playDemo() {
    video.play().catch(syncPlaybackControl);
}

function applyMotionPreference() {
    if (reducedMotion.matches) video.pause();
    else playDemo();
}

playback.hidden = false;
video.addEventListener('play', syncPlaybackControl);
video.addEventListener('pause', syncPlaybackControl);
playback.addEventListener('click', () => {
    if (video.paused) playDemo();
    else video.pause();
});
reducedMotion.addEventListener('change', applyMotionPreference);
applyMotionPreference();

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
