const api = browser;

const audio = new Audio(api.runtime.getURL('ost.mp3'));
audio.loop = true;
audio.volume = 0.5;

let userStopped = false;
let unlocked = false;


function stopAudio() {
    audio.pause();
}

async function restartAudio() {
    if (userStopped) return;
    audio.currentTime = 0;
    try {
        await audio.play();
        unlocked = true;
    }
    catch (e) {
        console.warn("OST autoplay blocked: ", e)
    }
}

async function toggleStop() {
    userStopped = !userStopped;
    if (userStopped) {
        stopAudio();
        api.browserAction.setBadgeText({ text: 'OFF' });
        api.browserAction.setBadgeBackgroundColor({ color: '#f44336' });
    }
    else {
        api.browserAction.setBadgeText({ text: '' });
        await restartAudio();
    }
}

api.windows.onFocusChanged.addListener(async (windowId) => {
    if (windowId === api.windows.WINDOW_ID_NONE) {
        stopAudio();
        api.browserAction.setBadgeText({ text: '' });
    }
    else {
        if (!userStopped) {
            await restartAudio();
        }
    }
});

api.runtime.onStartup.addListener(async () => {
    const win = await api.windows.getLastFocused().catch(() => null);
    if (win && win.focused && !userStopped) {
        await restartAudio();
    }
});

api.browserAction.onClicked.addListener(() => {
    toggleStop();
});

api.alarms.create('keepalive', { periodInMinutes: 1 });
api.alarms.onAlarm.addListener((alarm) => {
    if (alarm.name === 'keepalive') {

    }
});

restartAudio();