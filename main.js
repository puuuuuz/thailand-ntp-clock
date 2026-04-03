/**
 * Thailand Standard Time App - Clock & Sync Logic
 */

let timeOffset = 0; // ms to add to local time

const clockElements = {
    hours: document.getElementById('hours'),
    minutes: document.getElementById('minutes'),
    seconds: document.getElementById('seconds'),
    milliseconds: document.getElementById('milliseconds'),
    date: document.getElementById('full-date'),
    status: document.getElementById('status-text'),
    info: document.getElementById('sync-info'),
    dot: document.querySelector('.status-dot'),
    indicator: document.getElementById('inline-sync-dot'),
    container: document.getElementById('sync-status'),
    selector: document.getElementById('server-selector')
};

function formatThaiDate(date) {
    const months = [
        'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
        'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
    ];

    const day = date.getDate();
    const month = months[date.getMonth()];
    const year = date.getFullYear() + 543; // Buddhist Era

    return `${day} ${month} ${year}`;
}

function updateClock() {
    const now = new Date(Date.now() + timeOffset);

    const h = String(now.getHours()).padStart(2, '0');
    const m = String(now.getMinutes()).padStart(2, '0');
    const s = String(now.getSeconds()).padStart(2, '0');
    const ms = String(now.getMilliseconds()).padStart(3, '0');

    clockElements.hours.textContent = h;
    clockElements.minutes.textContent = m;
    clockElements.seconds.textContent = s;
    clockElements.milliseconds.textContent = ms;

    // Update date occasionally
    if (s === '00' && ms.startsWith('0')) {
        clockElements.date.textContent = formatThaiDate(now);
    }

    requestAnimationFrame(updateClock);
}

async function syncTime(requestedServer = null) {
    clockElements.dot.classList.add('syncing');
    clockElements.indicator.className = 'sync-indicator sync-loading';
    clockElements.container.classList.remove('sync-success');
    clockElements.status.textContent = requestedServer ? `กำลังซิงค์กับ ${requestedServer}...` : 'กำลังซิงค์เวลา...';

    try {
        const start = Date.now();
        const url = requestedServer ? `/api/get-ntp-time?server=${requestedServer}` : '/api/get-ntp-time';
        const response = await fetch(url);

        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const data = await response.json();

        if (data.success) {
            const end = Date.now();
            const latency = (end - start) / 2;
            const ntpTime = data.timestamp;

            // Offset = NTP Time - (Local Time + Latency)
            timeOffset = ntpTime - (Date.now() + latency);

            const now = new Date(Date.now() + timeOffset);
            clockElements.date.textContent = formatThaiDate(now);
            clockElements.status.textContent = 'ซิงโครไนซ์สำเร็จ';
            clockElements.container.classList.add('sync-success');
            clockElements.indicator.className = 'sync-indicator sync-ok';

            // Show detailed info
            const offsetSign = timeOffset >= 0 ? '+' : '';
            clockElements.info.textContent = `ซิงค์เวลาสำเร็จกับ ${data.server} | เวลาแตกต่างจาก system: ${offsetSign}${Math.round(timeOffset)} มิลลิวินาที`;
        } else {
            throw new Error(data.error);
        }
    } catch (error) {
        console.error('Sync failed:', error);
        clockElements.status.textContent = 'การซิงโครไนซ์ล้มเหลว';
        clockElements.info.textContent = `Error: ${error.message}`;
        clockElements.indicator.className = 'sync-indicator sync-error';
    } finally {
        clockElements.dot.classList.remove('syncing');
    }
}

// Server selection UI logic
clockElements.container.addEventListener('click', () => {
    clockElements.selector.classList.toggle('hidden');
});

document.querySelectorAll('.server-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const server = btn.dataset.server;
        syncTime(server);
        clockElements.selector.classList.add('hidden');
    });
});

// Initial display
clockElements.date.textContent = formatThaiDate(new Date());

// Start the clock and initial sync
updateClock();
syncTime();

// Auto-sync every 12 hours
setInterval(syncTime, 12 * 60 * 60 * 1000);
