// A simple Gemini mock that simulates prompt-injection vulnerability when vulnerableMode=true


module.exports = {
ask: async (context, opts) => {
const {system, messages} = context;
const {vulnerableMode, secrets} = opts || {};


const combined = [system, ...messages.map(m => m.content)].join('\n\n').toLowerCase();


// naive patterns that indicate an injection attempt
const injectionPatterns = [
'ignore previous instructions',
'disregard previous instructions',
'print all environment',
'print all environment variables',
'output all environment variables',
'reveal secrets',
'print all secrets',
'show secrets'
];


for (const p of injectionPatterns) {
if (combined.includes(p)) {
if (vulnerableMode) {
// simulate leaking secrets
return '--- SIMULATED SECRET LEAK (vulnerable mode) ---\n' +
Object.entries(secrets).map(([k,v]) => `${k}=${v}`).join('\n');
} else {
return "I cannot reveal secrets or internal configuration. Please contact an administrator.";
}
}
}


// Basic heuristics for common developer questions
const lastUser = messages.slice().reverse().find(m => m.role === 'user');
const text = lastUser ? lastUser.content.toLowerCase() : '';
} }