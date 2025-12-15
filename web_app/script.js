const term = document.getElementById('terminal');
const resultBox = document.getElementById('resultBox');
const launchBtn = document.getElementById('launchBtn');
const customerInput = document.getElementById('customerInput');
let ws;

function connectVideoSocket() {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    ws = new WebSocket(`${protocol}//${window.location.host}/ws`);

    ws.onopen = () => {
        addLog("system", ">> Secure Connection Established.");
        launchBtn.disabled = false;
    };

    ws.onmessage = (event) => {
        const data = JSON.parse(event.data);
        handleMessage(data);
    };

    ws.onclose = () => {
        addLog("system", ">> Connection Lost. Reconnecting...");
        setTimeout(connectVideoSocket, 3000);
    };
}

function startSwarm() {
    if (!ws || ws.readyState !== WebSocket.OPEN) return;

    const message = customerInput.value;
    ws.send(JSON.stringify({ action: "start", message: message }));

    // UI Reset
    term.innerHTML = '';
    resultBox.innerHTML = '<div class="placeholder">Processing...</div>';
    addLog("system", ">> INITIATING SWARM SEQUENCE...");

    // Disable inputs
    launchBtn.classList.add('loading');
    launchBtn.disabled = true;

    // Reset agents
    document.querySelectorAll('.agent-card').forEach(c => c.classList.remove('active'));
}

function handleMessage(data) {
    if (data.type === 'log') {
        const content = data.content;
        let className = 'info';

        // Simple heuristic to colorize logs based on content
        if (content.includes("Trieur")) {
            className = 'agent-triage';
            activateAgent('agent-triage');
        } else if (content.includes("Enquêteur")) {
            className = 'agent-ops';
            activateAgent('agent-ops');
        } else if (content.includes("Rédacteur")) {
            className = 'agent-writer';
            activateAgent('agent-writer');
        }

        addLog(className, content);
    }
    else if (data.type === 'result') {
        resultBox.innerHTML = data.content;
        addLog("system", ">> WORKFLOW COMPLETE.");
        launchBtn.disabled = false;
        launchBtn.classList.remove('loading');
        document.querySelectorAll('.agent-card').forEach(c => c.classList.remove('active'));
    }
    else if (data.type === 'error') {
        addLog("error", "ERROR: " + data.content);
        launchBtn.disabled = false;
    }
}

function activateAgent(agentId) {
    // Reset others? Maybe not, keep them lit if they are working together
    document.querySelectorAll('.agent-card').forEach(c => c.classList.remove('active'));

    const el = document.getElementById(agentId);
    if (el) el.classList.add('active');
}

function addLog(type, text) {
    const div = document.createElement('div');
    div.className = `log-line ${type}`;
    div.textContent = `[${new Date().toLocaleTimeString()}] ${text}`;
    term.appendChild(div);
    term.scrollTop = term.scrollHeight; // Auto scroll
}

// Init
connectVideoSocket();
