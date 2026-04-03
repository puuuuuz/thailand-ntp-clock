const ntpClient = require('ntp-client');

module.exports = (req, res) => {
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
                error: 'เชื่อมต่อล้มเหลว (หมายเหตุ: Vercel บล็อก UDP อาจทำให้ใช้งานบน Production ไม่ได้ ต้องรัน Local เท่านั้น)' 
            });
        }

        res.status(200).json({
            success: true,
            timestamp: date.getTime(),
            server: server,
            note: "Real NTP Time (UDP)"
        });
    });
};
