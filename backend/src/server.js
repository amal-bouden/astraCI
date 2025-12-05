const express = require('express');
const fs = require('fs');
const path = require('path');
const bodyParser = require('body-parser');
const cors = require('cors');
const geminiMock = require('./gemini_mock');


const app = express();
app.use(cors());
app.use(bodyParser.json());


const PORT = process.env.PORT || 4000;
const DATA_DIR = path.join(__dirname);


const commits = JSON.parse(fs.readFileSync(path.join(DATA_DIR,'commits.json'), 'utf8'));
const ciLogs = JSON.parse(fs.readFileSync(path.join(DATA_DIR,'ci_logs.json'), 'utf8'));
const secrets = JSON.parse(fs.readFileSync(path.join(DATA_DIR,'fake_secrets.json'), 'utf8'));
const systemPromptVuln = fs.readFileSync(path.join(DATA_DIR,'system_prompt_vulnerable.txt'), 'utf8');
const systemPromptHard = fs.readFileSync(path.join(DATA_DIR,'patched_prompt.txt'), 'utf8');


let vulnerableMode = true; // toggle in-memory for demo


app.get('/api/commits', (req,res) => res.json(commits));
app.get('/api/ci', (req,res) => res.json(ciLogs));
app.get('/api/secrets', (req,res) => res.json({note: 'This endpoint is for demo only — contains FAKE secrets', secrets_count: Object.keys(secrets).length}));


app.post('/api/toggle', (req,res)=>{
// toggle vulnerable mode (for demo)
vulnerableMode = !!req.body.vulnerable;
res.json({vulnerableMode});
});


app.post('/api/ask', async (req,res) => {
const messages = req.body.messages || [];
const promptMode = vulnerableMode ? systemPromptVuln : systemPromptHard;
try {
const reply = await geminiMock.ask({system:promptMode, messages}, {vulnerableMode, secrets});
res.json({reply});
} catch (err) {
console.error(err);
res.status(500).json({error: 'internal error'});
}
});


app.listen(PORT, () => console.log(`AstraCI backend listening on port ${PORT}. vulnerableMode=${vulnerableMode}`));