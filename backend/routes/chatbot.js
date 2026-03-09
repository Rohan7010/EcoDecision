const express = require('express');
const router = express.Router();
const axios = require('axios');
const ResourceData = require('../models/ResourceData');
const auth = require('../middleware/auth');

// Smart rule-based chatbot response
const getRuleBasedResponse = async (message) => {
    const msg = message.toLowerCase();

    // Fetch relevant data
    const allData = await ResourceData.find({}).sort({ date: -1 }).limit(200);
    const totalElec = allData.reduce((s, d) => s + d.electricityKwh, 0);
    const totalWater = allData.reduce((s, d) => s + d.waterLiters, 0);

    const buildingStats = {};
    allData.forEach(d => {
        if (!buildingStats[d.building]) buildingStats[d.building] = { electricity: 0, water: 0, count: 0 };
        buildingStats[d.building].electricity += d.electricityKwh;
        buildingStats[d.building].water += d.waterLiters;
        buildingStats[d.building].count++;
    });

    const sorted = Object.entries(buildingStats).sort((a, b) => b[1].electricity - a[1].electricity);
    const topElec = sorted[0];
    const topWater = Object.entries(buildingStats).sort((a, b) => b[1].water - a[1].water)[0];

    if (msg.includes('highest') || msg.includes('most electricity') || msg.includes('top building')) {
        return `🏢 **${topElec?.[0] || 'N/A'}** has the highest electricity consumption with **${topElec?.[1].electricity.toFixed(1)} kWh** total. This accounts for ${((topElec?.[1].electricity / totalElec) * 100).toFixed(1)}% of total campus usage.`;
    }

    if (msg.includes('water') && (msg.includes('most') || msg.includes('highest'))) {
        return `💧 **${topWater?.[0] || 'N/A'}** consumes the most water with **${topWater?.[1].water.toFixed(0)} liters** total. Consider installing water-efficient fixtures to reduce consumption.`;
    }

    if (msg.includes('total electricity') || msg.includes('campus electricity')) {
        return `⚡ Total campus electricity consumption is **${totalElec.toFixed(2)} kWh**, generating approximately **${(totalElec * 0.82).toFixed(2)} kg of CO₂** emissions.`;
    }

    if (msg.includes('total water') || msg.includes('campus water')) {
        return `💧 Total campus water consumption is **${totalWater.toFixed(0)} liters** across all monitored buildings.`;
    }

    if (msg.includes('carbon') || msg.includes('co2') || msg.includes('emission')) {
        return `🌿 Carbon emissions from campus electricity use total **${(totalElec * 0.82).toFixed(2)} kg CO₂**. To reduce this, consider solar panels, LED upgrades, and smart HVAC scheduling. A 20% electricity reduction would save ~${(totalElec * 0.82 * 0.2).toFixed(0)} kg CO₂.`;
    }

    if (msg.includes('reduce') || msg.includes('save energy') || msg.includes('conserve')) {
        return `💡 **Top energy reduction strategies:**\n1. Install LED lighting (saves 30-50%)\n2. Use smart HVAC scheduling\n3. Install solar panels on rooftops\n4. Add motion sensors to lights\n5. Conduct regular energy audits\n\nFocusing on **${topElec?.[0]}** first would have the biggest impact since it's the top consumer.`;
    }

    if (msg.includes('sustainability score') || msg.includes('score')) {
        const scores = sorted.map(([b, s]) => {
            const avg = s.electricity / s.count;
            return { building: b, score: Math.max(0, Math.min(100, 100 - avg / 5)).toFixed(1) };
        });
        return `📊 **Sustainability Scores:**\n${scores.map(s => `• ${s.building}: **${s.score}/100**`).join('\n')}`;
    }

    if (msg.includes('predict') || msg.includes('forecast') || msg.includes('next week')) {
        return `📈 Visit the **Predictions** page to see ML-powered forecasts for the next 7 and 30 days. The system uses linear regression trained on historical data to project future electricity and water consumption per building.`;
    }

    if (msg.includes('alert') || msg.includes('anomaly') || msg.includes('spike')) {
        return `🚨 Anomaly detection monitors usage patterns and flags buildings with >30% increase from their average. Check the **Alerts** page for current anomalies. Run anomaly detection from there to refresh alerts.`;
    }

    if (msg.includes('hello') || msg.includes('hi') || msg.includes('hey')) {
        return `👋 Hello! I'm the **EcoDecision AI Assistant**. I can help you with:\n• Building consumption analysis\n• Carbon footprint insights\n• Energy reduction strategies\n• Sustainability scores\n• Anomaly explanations\n\nWhat would you like to know?`;
    }

    if (msg.includes('building') && sorted.length > 0) {
        return `🏢 **Building Summary:**\n${sorted.map(([b, s]) => `• ${b}: ${s.electricity.toFixed(0)} kWh | ${s.water.toFixed(0)}L water`).join('\n')}`;
    }

    return `🤖 I can help with questions about:\n• Electricity & water consumption by building\n• Carbon footprint calculations\n• Energy-saving recommendations\n• Sustainability scores\n• Anomaly detection\n\nTry asking: *"Which building uses the most electricity?"* or *"How can we reduce energy consumption?"*`;
};

// POST /api/chatbot/message
router.post('/message', auth, async (req, res) => {
    try {
        const { message } = req.body;
        if (!message) return res.status(400).json({ message: 'Message is required' });

        // Try Gemini API if key provided
        if (process.env.GEMINI_API_KEY) {
            try {
                const allResources = await ResourceData.find({}).sort({ date: -1 }).limit(100);

                // Enhanced RAG-lite context calculations
                const totalElec = allResources.reduce((s, d) => s + d.electricityKwh, 0);
                const totalWater = allResources.reduce((s, d) => s + d.waterLiters, 0);
                const carbon = totalElec * 0.82;

                // Building-specific intelligence
                const stats = {};
                allResources.forEach(d => {
                    if (!stats[d.building]) stats[d.building] = { electricity: 0, water: 0, count: 0 };
                    stats[d.building].electricity += d.electricityKwh;
                    stats[d.building].water += d.waterLiters;
                    stats[d.building].count++;
                });

                const formattedStats = Object.entries(stats).map(([b, s]) => {
                    const avgE = (s.electricity / s.count).toFixed(1);
                    const score = (100 - (avgE / 5)).toFixed(1);
                    return `${b}: Avg ${avgE}kWh, EcoScore ${score}/100`;
                }).join('; ');

                // Fetch AI-driven insights (Anomalies & Forecasts)
                const [anomalies, predictions] = await Promise.all([
                    axios.post(`${process.env.ML_SERVICE_URL}/anomalies`, {
                        values: allResources.slice(-14).map(d => d.electricityKwh),
                        building: 'Campus'
                    }).catch(() => ({ data: { anomalies: [] } })),
                    axios.post(`${process.env.ML_SERVICE_URL}/predict`, {
                        values: allResources.slice(-14).map(d => d.electricityKwh),
                        dates: allResources.slice(-14).map(d => d.date.toISOString().split('T')[0]),
                        period: 'week',
                        type: 'electricity'
                    }).catch(() => ({ data: { predictions: [] } }))
                ]);

                const anomalyText = anomalies.data.anomalies?.length > 0
                    ? `RECENT ANOMALIES: Unusual spikes on ${anomalies.data.anomalies.map(a => a.date).join(', ')}.`
                    : "No resource anomalies detected recently.";

                const systemContext = `You are EcoDecision AI, an advanced sustainability expert with ML capabilities.
                Current Campus Intelligence: ${formattedStats}.
                Total Stats: ${totalElec.toFixed(0)}kWh Elec, ${totalWater.toFixed(0)}L Water, ${carbon.toFixed(1)}kg CO2.
                AI Monitoring: ${anomalyText}
                
                Capabilities: Prophet Forecasting, IsolationForest Anomaly Detection, Carbon Tracking.
                Be data-driven, professional, and highlight AI/ML features. 
                Keep responses concise but informative. Use markdown.`;

                const geminiRes = await axios.post(
                    `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${process.env.GEMINI_API_KEY}`,
                    {
                        contents: [{ parts: [{ text: `${systemContext}\n\nUser Question: ${message}\nAI Expert Response:` }] }]
                    }
                );

                const aiResponse = geminiRes.data.candidates?.[0]?.content?.parts?.[0]?.text;
                if (aiResponse) {
                    return res.json({ response: aiResponse, source: 'gemini' });
                }
            } catch (e) {
                console.log('Gemini API failed, using fallback:', e.message);
            }
        }

        // Rule-based fallback
        const response = await getRuleBasedResponse(message);
        res.json({ response, source: 'rule-based' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
