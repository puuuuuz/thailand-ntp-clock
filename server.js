const express = require('express');
const path = require('path');
const ntpClient = require('ntp-client');

const app = express();
const PORT = 3000;

// เสิร์ฟไฟล์หน้าเว็บ (HTML, CSS, JS) จากโฟลเดอร์ปัจจุบัน
app.use(express.static(__dirname));

// สร้าง API จำลองให้เหมือนกับ Vercel
app.get('/api/get-ntp-time', (req, res) => {
    const server = req.query.server || 'time1.nimt.or.th';

    const allowedServers = [
        'time1.nimt.or.th',
        'time2.nimt.or.th',
        'time3.nimt.or.th',
        'time4.nimt.or.th',
        'time5.nimt.or.th'
    ];

    if (!allowedServers.includes(server)) {
        return res.status(400).json({ success: false, error: 'Invalid NTP server specified.' });
    }

    ntpClient.getNetworkTime(server, 123, (err, date) => {
        if (err) {
            console.error('NTP Error:', err);
            return res.status(500).json({ 
                success: false, 
                error: 'เชื่อมต่อล้มเหลว' 
            });
        }

        res.status(200).json({
            success: true,
            timestamp: date.getTime(),
            server: server,
            note: "Real NTP Time (UDP)"
        });
    });
});

app.listen(PORT, () => {
    console.log(`> Test Server is running at http://localhost:${PORT}`);
    console.log(`> กรุณากดเปิดลิงก์ด้านบนเพื่อนใช้งานหน้าเว็บครับ`);
});
