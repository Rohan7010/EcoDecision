require('dotenv').config();
const express = require('express');
const router = express.Router();
const axios = require('axios');
const ResourceData = require('../models/ResourceData');
const Building = require('../models/Building');
const Alert = require('../models/Alert');
const Recommendation = require('../models/Recommendation');
const auth = require('../middleware/auth');

// Smart rule-based chatbot response
const getRuleBasedResponse = async (message, hideNote = false) => {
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

    if (msg.includes('highest') || msg.includes('most electricity') || msg.includes('top building') || msg.includes('high amount of electricity')) {
        return `🏢 **${topElec?.[0] || 'N/A'}** has the highest electricity consumption with **${topElec?.[1].electricity.toFixed(1)} kWh** total. This accounts for ${((topElec?.[1].electricity / totalElec) * 100).toFixed(1)}% of total campus usage.` + (hideNote ? '' : `\n\n*Note: Add a Google Gemini API Key to enable deep, real-time AI analysis.*`);
    }

    if (msg.includes('water') && (msg.includes('most') || msg.includes('highest') || msg.includes('increase'))) {
        return `💧 **${topWater?.[0] || 'N/A'}** consumes the most water with **${topWater?.[1].water.toFixed(0)} liters** total. Consider checking for leaks or installing water-efficient fixtures to reduce consumption.` + (hideNote ? '' : `\n\n*Note: Add a Google Gemini API Key to enable deep, real-time AI analysis.*`);
    }

    if (msg.includes('report') || msg.includes('weekly')) {
        return `📊 **Weekly Report Summary:**\n• Total Electricity: ${totalElec.toFixed(1)} kWh\n• Total Water: ${totalWater.toFixed(0)} L\n• Top Consumer: ${topElec?.[0] || 'N/A'}` + (hideNote ? '' : `\n\n*Note: Add a Google Gemini API Key to enable automated, detailed AI reporting.*`);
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

    if (msg.includes('reduce') || msg.includes('energy-saving') || msg.includes('conserve') || msg.includes('strategies')) {
        return `💡 **Top energy-saving strategies:**\n1. Install LED lighting (saves 30-50%)\n2. Use smart HVAC scheduling\n3. Install solar panels on rooftops\n4. Add motion sensors to lights\n5. Conduct regular energy audits\n\nFocusing on **${topElec?.[0]}** first would have the biggest impact since it's the top consumer.`;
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

    if (msg.includes('alert') || msg.includes('anomaly') || msg.includes('pending')) {
        return `🚨 Check the **Alerts** page for current anomalies or pending alerts. The system monitors usage patterns and flags buildings with >30% increase from their average.`;
    }

    if (msg.includes('hello') || msg.includes('hi') || msg.includes('hey')) {
        return `👋 Hello! I'm the **EcoDecision Assistant**. I can help you with:\n• Building consumption analysis\n• Carbon footprint insights\n• Energy reduction strategies\n• Sustainability scores\n• Anomaly explanations\n\n**Note: To unlock the powerful Real-Time AI that analyzes all your data dynamically, please add your GEMINI_API_KEY in the backend/.env file.**`;
    }

    if (msg.includes('building') && sorted.length > 0) {
        return `🏢 **Building Summary:**\n${sorted.map(([b, s]) => `• ${b}: ${s.electricity.toFixed(0)} kWh | ${s.water.toFixed(0)}L water`).join('\n')}`;
    }

    return `🤖 I am currently running in **basic rule-based mode** because there is no API Key.\n\nTo enable the powerful Real-Time AI that analyzes all reports and data, please add your **GEMINI_API_KEY** to \`backend/.env\` and restart the server.\n\nTry asking: *"Which building used the high amount of electricity?"*`;
};

const { GoogleGenerativeAI } = require('@google/generative-ai');

// POST /api/chatbot/message
router.post('/message', auth, async (req, res) => {
    try {
        const { message } = req.body;
        if (!message) return res.status(400).json({ message: 'Message is required' });

        // Try Gemini API if key provided
        if (process.env.GEMINI_API_KEY) {
            try {
                const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY.trim());
                const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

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

                // Enhanced context using all app data
                const [buildings, alerts, recommendations] = await Promise.all([
                    Building.find({}).lean(),
                    Alert.find({ resolved: false }).lean(),
                    Recommendation.find({}).sort({ generatedAt: -1 }).limit(10).lean()
                ]);

                const buildingContext = buildings.map(b =>
                    `[${b.buildingId}] ${b.name} (${b.type}): Score ${b.sustainabilityScore}/100, Area ${b.totalArea}sqft, Target Reductions: ${b.targetElectricityReduction}% Elec, ${b.targetWaterReduction}% Water`
                ).join(' | ');

                const alertContext = alerts.length > 0
                    ? alerts.map(a => `${a.severity.toUpperCase()} Alert on ${a.building}: ${a.message} (+${a.percentageIncrease}%)`).join(' | ')
                    : 'No active alerts.';

                const recContext = recommendations.length > 0
                    ? recommendations.map(r => `Rec for ${r.building}: ${r.suggestions[0]}`).join(' | ')
                    : 'No recent recommendations.';

                const systemPrompt = `You are EcoDecision AI, an advanced sustainability expert with ML capabilities integrated directly into the campus dashboard.
                You have exclusive real-time access to the following campus intelligence to answer user questions accurately. Do not invent data; use this context.
                
                --- CURRENT DATA SNAPSHOT ---
                Overall Consumption Stats: ${totalElec.toFixed(0)}kWh Elec, ${totalWater.toFixed(0)}L Water, ${carbon.toFixed(1)}kg CO2 emissions.
                Building Usage History: ${formattedStats}.
                Building Profiles: ${buildingContext}
                Active System Alerts: ${alertContext}
                Recent AI Recommendations: ${recContext}
                AI Anomaly Monitoring: ${anomalyText}
                --- END OF SNAPSHOT ---
                
                Key Capabilities: Prophet Forecasting, IsolationForest Anomaly Detection, Carbon Tracking, Real-time Reporting.
                Instructions: Be highly data-driven, professional, and highlight specific buildings, numbers, and active alerts from the snapshot when relevant. 
                Answer the user's specific query. Keep responses concise but informative. Format heavily with markdown to look great in chat.
                
                User Question: ${message}
                AI Expert Response:`;

                const result = await model.generateContent(systemPrompt);
                const aiResponse = result.response.text();

                if (aiResponse) {
                    return res.json({ response: aiResponse, source: 'gemini' });
                }
            } catch (e) {
                console.error('Gemini SDK Error:', e);
                console.log('Gemini API failed, using fallback.');
            }
        }

        // Rule-based fallback
        const response = await getRuleBasedResponse(message, !!process.env.GEMINI_API_KEY);
        res.json({ response, source: 'rule-based' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
