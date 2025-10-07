// Web Security JavaScript - Made by Hitansh Parikh - 23CS054

// Global variables
let currentSection = 'home';
let currentUser = null;
let sessionData = {
    id: null,
    loginTime: null,
    lastActivity: null,
    expiry: null
};
let securityScore = 85;
let threatCount = 5678;

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

// Initialize application
function initializeApp() {
    showSection('home');
    setupEventListeners();
    updateSecurityStatus();
    startSecurityMonitoring();
    loadSecurityStats();
}

// Setup event listeners
function setupEventListeners() {
    // Navigation links
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const section = this.getAttribute('href').substring(1);
            showSection(section);
        });
    });
    
    // Password strength checker
    const passwordInput = document.getElementById('passwordInput');
    if (passwordInput) {
        passwordInput.addEventListener('input', checkPasswordStrength);
    }
    
    // Hash input
    const hashInput = document.getElementById('hashInput');
    if (hashInput) {
        hashInput.addEventListener('input', debounce(generateHash, 500));
    }
    
    // Verification code input
    const verificationCode = document.getElementById('verificationCode');
    if (verificationCode) {
        verificationCode.addEventListener('input', function(e) {
            e.target.value = e.target.value.replace(/\D/g, '');
            if (e.target.value.length === 6) {
                verifyTwoFactor();
            }
        });
    }
    
    // File input
    const fileInput = document.getElementById('fileInput');
    if (fileInput) {
        fileInput.addEventListener('change', handleFileSelection);
    }
    
    // XSS demo inputs
    const userInput = document.getElementById('userInput');
    if (userInput) {
        userInput.addEventListener('input', debounce(updateXSSDemo, 300));
    }
    
    // SQL demo inputs
    const username = document.getElementById('username');
    const password = document.getElementById('password');
    if (username && password) {
        username.addEventListener('input', updateSQLDemo);
        password.addEventListener('input', updateSQLDemo);
    }
}

// Show section
function showSection(sectionName) {
    // Update navigation
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    
    document.querySelector(`[href="#${sectionName}"]`).classList.add('active');
    
    // Update sections
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });
    
    const targetSection = document.getElementById(`${sectionName}Section`);
    if (targetSection) {
        targetSection.classList.add('active');
        currentSection = sectionName;
        
        // Load section-specific content
        switch(sectionName) {
            case 'authentication':
                initializeAuthenticationDemo();
                break;
            case 'encryption':
                initializeEncryptionDemo();
                break;
            case 'xss-protection':
                initializeXSSDemo();
                break;
            case 'sql-injection':
                initializeSQLDemo();
                break;
            case 'security-audit':
                initializeSecurityAudit();
                break;
        }
    }
}

// Password Strength Checker
function checkPasswordStrength() {
    const password = document.getElementById('passwordInput').value;
    const strengthBar = document.getElementById('strengthBar');
    const strengthText = document.getElementById('strengthText');
    const requirementsList = document.getElementById('requirementsList');
    
    if (!password) {
        strengthBar.className = 'strength-bar';
        strengthBar.style.width = '0%';
        strengthText.textContent = 'Enter a password to check strength';
        strengthText.className = 'strength-text';
        updateRequirements(password);
        return;
    }
    
    const requirements = {
        length: password.length >= 8,
        uppercase: /[A-Z]/.test(password),
        lowercase: /[a-z]/.test(password),
        number: /\d/.test(password),
        special: /[!@#$%^&*(),.?":{}|<>]/.test(password)
    };
    
    const metRequirements = Object.values(requirements).filter(Boolean).length;
    let strength = 'weak';
    let score = 0;
    
    if (metRequirements >= 5) {
        strength = 'strong';
        score = 100;
    } else if (metRequirements >= 4) {
        strength = 'good';
        score = 75;
    } else if (metRequirements >= 3) {
        strength = 'fair';
        score = 50;
    } else {
        strength = 'weak';
        score = 25;
    }
    
    // Additional scoring based on length and complexity
    if (password.length >= 12) score += 10;
    if (password.length >= 16) score += 10;
    if (/[!@#$%^&*(),.?":{}|<>].*[!@#$%^&*(),.?":{}|<>]/.test(password)) score += 5;
    
    score = Math.min(score, 100);
    
    strengthBar.className = `strength-bar ${strength}`;
    strengthBar.style.width = `${score}%`;
    strengthText.textContent = `Password strength: ${strength.toUpperCase()} (${score}%)`;
    strengthText.className = `strength-text ${strength}`;
    
    updateRequirements(password);
}

function updateRequirements(password) {
    const requirements = {
        length: password.length >= 8,
        uppercase: /[A-Z]/.test(password),
        lowercase: /[a-z]/.test(password),
        number: /\d/.test(password),
        special: /[!@#$%^&*(),.?":{}|<>]/.test(password)
    };
    
    Object.keys(requirements).forEach(req => {
        const element = document.querySelector(`[data-requirement="${req}"]`);
        if (element) {
            element.classList.toggle('met', requirements[req]);
        }
    });
}

// Toggle password visibility
function togglePasswordVisibility() {
    const passwordInput = document.getElementById('passwordInput');
    const toggleIcon = document.getElementById('passwordToggleIcon');
    
    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        toggleIcon.className = 'fas fa-eye-slash';
    } else {
        passwordInput.type = 'password';
        toggleIcon.className = 'fas fa-eye';
    }
}

// Hash Generation
function generateHash() {
    const input = document.getElementById('hashInput').value;
    const algorithm = document.getElementById('hashAlgorithm').value;
    const resultDiv = document.getElementById('hashResult');
    
    if (!input.trim()) {
        resultDiv.innerHTML = '';
        return;
    }
    
    let hash = '';
    
    try {
        switch(algorithm) {
            case 'sha256':
                hash = CryptoJS.SHA256(input).toString();
                break;
            case 'sha1':
                hash = CryptoJS.SHA1(input).toString();
                break;
            case 'md5':
                hash = CryptoJS.MD5(input).toString();
                break;
            default:
                hash = 'Unknown algorithm';
        }
        
        resultDiv.innerHTML = `
            <h6>Hash Result (${algorithm.toUpperCase()}):</h6>
            <code>${hash}</code>
            <div class="mt-2">
                <button class="btn btn-sm btn-outline-primary" onclick="copyToClipboard('${hash}')">
                    <i class="fas fa-copy me-1"></i>Copy Hash
                </button>
            </div>
        `;
    } catch (error) {
        resultDiv.innerHTML = `<div class="alert alert-danger">Error generating hash: ${error.message}</div>`;
    }
}

// Two-Factor Authentication
function generateQRCode() {
    const qrPlaceholder = document.querySelector('.qr-placeholder');
    qrPlaceholder.innerHTML = `
        <div class="qr-code-generated">
            <img src="https://via.placeholder.com/200x200/28a745/ffffff?text=QR+CODE" alt="QR Code" class="img-fluid mb-3">
            <p><strong>Secret Key:</strong> <code>JBSWY3DPEHPK3PXP</code></p>
            <p class="text-muted">Scan with Google Authenticator or Authy</p>
        </div>
    `;
    showToast('QR Code generated successfully!', 'success');
}

function verifyTwoFactor() {
    const code = document.getElementById('verificationCode').value;
    
    if (code.length !== 6) {
        showToast('Please enter a 6-digit verification code', 'warning');
        return;
    }
    
    // Simulate verification (in real app, this would be server-side)
    const isValid = code === '123456'; // Demo code
    
    if (isValid) {
        showToast('Two-factor authentication verified successfully!', 'success');
        document.getElementById('verificationCode').value = '';
    } else {
        showToast('Invalid verification code. Please try again.', 'error');
    }
}

function generateBackupCodes() {
    const backupCodesDiv = document.getElementById('backupCodes');
    const codes = [];
    
    for (let i = 0; i < 10; i++) {
        codes.push(Math.random().toString(36).substr(2, 8).toUpperCase());
    }
    
    backupCodesDiv.innerHTML = `
        <h6><i class="fas fa-key me-2"></i>Backup Codes</h6>
        <div class="backup-codes-list">
            ${codes.map(code => `<span class="backup-code">${code}</span>`).join('')}
        </div>
        <div class="mt-3">
            <button class="btn btn-sm btn-outline-primary" onclick="downloadBackupCodes()">
                <i class="fas fa-download me-1"></i>Download Codes
            </button>
        </div>
    `;
}

function downloadBackupCodes() {
    const codes = Array.from(document.querySelectorAll('.backup-code')).map(el => el.textContent).join('\n');
    const blob = new Blob([`SecureWeb Pro - Backup Codes\n\n${codes}`], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'backup-codes.txt';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup codes downloaded successfully!', 'success');
}

// Session Management
function extendSession() {
    if (!currentUser) {
        showToast('No active session to extend', 'warning');
        return;
    }
    
    sessionData.expiry = new Date(Date.now() + 30 * 60 * 1000); // Extend by 30 minutes
    updateSessionDisplay();
    showToast('Session extended by 30 minutes', 'success');
}

function terminateSession() {
    if (!currentUser) {
        showToast('No active session to terminate', 'warning');
        return;
    }
    
    currentUser = null;
    sessionData = { id: null, loginTime: null, lastActivity: null, expiry: null };
    updateSessionDisplay();
    updateUserInfo();
    showToast('Session terminated successfully', 'info');
}

function viewAllSessions() {
    // Simulate multiple sessions
    const sessions = [
        { id: 'sess_001', device: 'Chrome Browser', location: 'New York, USA', active: true },
        { id: 'sess_002', device: 'Mobile App', location: 'Los Angeles, USA', active: false },
        { id: 'sess_003', device: 'Firefox Browser', location: 'London, UK', active: false }
    ];
    
    let sessionHtml = '<h6>All Sessions</h6>';
    sessions.forEach(session => {
        sessionHtml += `
            <div class="session-item ${session.active ? 'active' : ''}">
                <div class="session-info">
                    <strong>${session.device}</strong><br>
                    <small>${session.location}</small>
                </div>
                <div class="session-status">
                    ${session.active ? '<span class="badge bg-success">Active</span>' : '<span class="badge bg-secondary">Inactive</span>'}
                </div>
            </div>
        `;
    });
    
    showModal('Session Management', sessionHtml);
}

function updateSessionDisplay() {
    const sessionIdEl = document.getElementById('sessionId');
    const loginTimeEl = document.getElementById('loginTime');
    const lastActivityEl = document.getElementById('lastActivity');
    const sessionExpiryEl = document.getElementById('sessionExpiry');
    
    if (currentUser && sessionData.id) {
        sessionIdEl.textContent = sessionData.id;
        loginTimeEl.textContent = sessionData.loginTime ? sessionData.loginTime.toLocaleString() : 'N/A';
        lastActivityEl.textContent = sessionData.lastActivity ? sessionData.lastActivity.toLocaleString() : 'N/A';
        sessionExpiryEl.textContent = sessionData.expiry ? sessionData.expiry.toLocaleString() : 'N/A';
    } else {
        sessionIdEl.textContent = 'Not authenticated';
        loginTimeEl.textContent = 'N/A';
        lastActivityEl.textContent = 'N/A';
        sessionExpiryEl.textContent = 'N/A';
    }
}

// Encryption Functions
function generateEncryptionKey() {
    const key = CryptoJS.lib.WordArray.random(256/8).toString();
    document.getElementById('encryptionKey').value = key;
}

function encryptText() {
    const plainText = document.getElementById('plainText').value;
    const key = document.getElementById('encryptionKey').value;
    const algorithm = document.getElementById('encryptionAlgorithm').value;
    const encryptedTextEl = document.getElementById('encryptedText');
    
    if (!plainText.trim()) {
        showToast('Please enter text to encrypt', 'warning');
        return;
    }
    
    if (!key.trim()) {
        showToast('Please provide an encryption key', 'warning');
        return;
    }
    
    try {
        let encrypted = '';
        
        switch(algorithm) {
            case 'aes':
                encrypted = CryptoJS.AES.encrypt(plainText, key).toString();
                break;
            case 'des':
                encrypted = CryptoJS.DES.encrypt(plainText, key).toString();
                break;
            case 'rsa':
                // Simulate RSA encryption (actual implementation would require RSA library)
                encrypted = btoa(plainText) + '_RSA_ENCRYPTED';
                break;
            case 'blowfish':
                // Simulate Blowfish (would require additional library)
                encrypted = btoa(plainText) + '_BLOWFISH_ENCRYPTED';
                break;
            default:
                encrypted = 'Unknown algorithm';
        }
        
        encryptedTextEl.value = encrypted;
        showToast('Text encrypted successfully!', 'success');
    } catch (error) {
        showToast(`Encryption error: ${error.message}`, 'error');
    }
}

function decryptText() {
    const encryptedText = document.getElementById('encryptedText').value;
    const key = document.getElementById('encryptionKey').value;
    const algorithm = document.getElementById('encryptionAlgorithm').value;
    const plainTextEl = document.getElementById('plainText');
    
    if (!encryptedText.trim()) {
        showToast('Please provide encrypted text to decrypt', 'warning');
        return;
    }
    
    if (!key.trim()) {
        showToast('Please provide the decryption key', 'warning');
        return;
    }
    
    try {
        let decrypted = '';
        
        switch(algorithm) {
            case 'aes':
                const bytes = CryptoJS.AES.decrypt(encryptedText, key);
                decrypted = bytes.toString(CryptoJS.enc.Utf8);
                break;
            case 'des':
                const desBytes = CryptoJS.DES.decrypt(encryptedText, key);
                decrypted = desBytes.toString(CryptoJS.enc.Utf8);
                break;
            case 'rsa':
                // Simulate RSA decryption
                if (encryptedText.endsWith('_RSA_ENCRYPTED')) {
                    decrypted = atob(encryptedText.replace('_RSA_ENCRYPTED', ''));
                } else {
                    throw new Error('Invalid RSA encrypted text');
                }
                break;
            case 'blowfish':
                // Simulate Blowfish decryption
                if (encryptedText.endsWith('_BLOWFISH_ENCRYPTED')) {
                    decrypted = atob(encryptedText.replace('_BLOWFISH_ENCRYPTED', ''));
                } else {
                    throw new Error('Invalid Blowfish encrypted text');
                }
                break;
            default:
                decrypted = 'Unknown algorithm';
        }
        
        if (!decrypted) {
            throw new Error('Failed to decrypt - invalid key or corrupted data');
        }
        
        plainTextEl.value = decrypted;
        showToast('Text decrypted successfully!', 'success');
    } catch (error) {
        showToast(`Decryption error: ${error.message}`, 'error');
    }
}

// File Encryption
function generateFileKey() {
    const key = CryptoJS.lib.WordArray.random(256/8).toString();
    document.getElementById('fileEncryptionKey').value = key;
}

function handleFileSelection() {
    const fileInput = document.getElementById('fileInput');
    const fileStatus = document.getElementById('fileStatus');
    
    if (fileInput.files && fileInput.files[0]) {
        const file = fileInput.files[0];
        fileStatus.innerHTML = `
            <div class="alert alert-info">
                <i class="fas fa-file me-2"></i>
                Selected: ${file.name} (${(file.size / 1024).toFixed(2)} KB)
            </div>
        `;
    }
}

function encryptFile() {
    const fileInput = document.getElementById('fileInput');
    const key = document.getElementById('fileEncryptionKey').value;
    const fileStatus = document.getElementById('fileStatus');
    
    if (!fileInput.files || !fileInput.files[0]) {
        showToast('Please select a file to encrypt', 'warning');
        return;
    }
    
    if (!key.trim()) {
        showToast('Please provide an encryption key', 'warning');
        return;
    }
    
    const file = fileInput.files[0];
    const reader = new FileReader();
    
    reader.onload = function(e) {
        try {
            const fileContent = e.target.result;
            const encrypted = CryptoJS.AES.encrypt(fileContent, key).toString();
            
            // Create download link
            const blob = new Blob([encrypted], { type: 'text/plain' });
            const url = URL.createObjectURL(blob);
            
            fileStatus.innerHTML = `
                <div class="alert alert-success">
                    <i class="fas fa-check-circle me-2"></i>
                    File encrypted successfully!
                    <div class="mt-2">
                        <a href="${url}" download="${file.name}.encrypted" class="btn btn-sm btn-success">
                            <i class="fas fa-download me-1"></i>Download Encrypted File
                        </a>
                    </div>
                </div>
            `;
            
            showToast('File encrypted successfully!', 'success');
        } catch (error) {
            showToast(`File encryption error: ${error.message}`, 'error');
        }
    };
    
    reader.readAsText(file);
}

function decryptFile() {
    const fileInput = document.getElementById('fileInput');
    const key = document.getElementById('fileEncryptionKey').value;
    const fileStatus = document.getElementById('fileStatus');
    
    if (!fileInput.files || !fileInput.files[0]) {
        showToast('Please select an encrypted file to decrypt', 'warning');
        return;
    }
    
    if (!key.trim()) {
        showToast('Please provide the decryption key', 'warning');
        return;
    }
    
    const file = fileInput.files[0];
    const reader = new FileReader();
    
    reader.onload = function(e) {
        try {
            const encryptedContent = e.target.result;
            const bytes = CryptoJS.AES.decrypt(encryptedContent, key);
            const decrypted = bytes.toString(CryptoJS.enc.Utf8);
            
            if (!decrypted) {
                throw new Error('Failed to decrypt - invalid key or corrupted file');
            }
            
            // Create download link
            const originalName = file.name.replace('.encrypted', '');
            const blob = new Blob([decrypted], { type: 'text/plain' });
            const url = URL.createObjectURL(blob);
            
            fileStatus.innerHTML = `
                <div class="alert alert-success">
                    <i class="fas fa-check-circle me-2"></i>
                    File decrypted successfully!
                    <div class="mt-2">
                        <a href="${url}" download="${originalName}" class="btn btn-sm btn-success">
                            <i class="fas fa-download me-1"></i>Download Decrypted File
                        </a>
                    </div>
                </div>
            `;
            
            showToast('File decrypted successfully!', 'success');
        } catch (error) {
            showToast(`File decryption error: ${error.message}`, 'error');
        }
    };
    
    reader.readAsText(file);
}

// Digital Signature
function generateSignature() {
    const text = document.getElementById('signatureText').value;
    const resultDiv = document.getElementById('signatureResult');
    
    if (!text.trim()) {
        showToast('Please enter text to sign', 'warning');
        return;
    }
    
    // Simulate digital signature generation
    const signature = CryptoJS.SHA256(text + 'PRIVATE_KEY_SIMULATION').toString();
    
    resultDiv.innerHTML = `
        <h6>Digital Signature:</h6>
        <code>${signature}</code>
        <div class="mt-2">
            <button class="btn btn-sm btn-outline-primary" onclick="copyToClipboard('${signature}')">
                <i class="fas fa-copy me-1"></i>Copy Signature
            </button>
        </div>
    `;
    
    showToast('Digital signature generated!', 'success');
}

function verifySignature() {
    const text = document.getElementById('signatureText').value;
    const resultDiv = document.getElementById('signatureResult');
    
    if (!text.trim()) {
        showToast('Please enter text to verify', 'warning');
        return;
    }
    
    // Simulate signature verification
    const expectedSignature = CryptoJS.SHA256(text + 'PRIVATE_KEY_SIMULATION').toString();
    const currentSignature = resultDiv.querySelector('code')?.textContent;
    
    if (currentSignature && currentSignature === expectedSignature) {
        resultDiv.innerHTML += `
            <div class="alert alert-success mt-2">
                <i class="fas fa-check-circle me-2"></i>
                Signature is valid and authentic!
            </div>
        `;
        showToast('Signature verified successfully!', 'success');
    } else {
        showToast('Please generate a signature first', 'warning');
    }
}

// XSS Protection Demo
function initializeXSSDemo() {
    updateXSSDemo();
}

function updateXSSDemo() {
    const userInput = document.getElementById('userInput');
    if (userInput) {
        const input = userInput.value;
        updateSQLDemo(); // Also update SQL demo if both inputs are visible
    }
}

function demonstrateXSS() {
    const input = document.getElementById('userInput').value;
    const vulnerableOutput = document.getElementById('vulnerableOutput');
    
    // WARNING: This is for educational purposes only!
    vulnerableOutput.innerHTML = `
        <h6>Vulnerable Output (DO NOT USE IN PRODUCTION):</h6>
        <div class="output-content">
            ${input}
        </div>
        <div class="alert alert-danger mt-2">
            <i class="fas fa-exclamation-triangle me-2"></i>
            This output is vulnerable to XSS attacks!
        </div>
    `;
    
    showToast('Vulnerable XSS demonstration executed (educational only)', 'warning');
}

function demonstrateSafeXSS() {
    const input = document.getElementById('userInput').value;
    const protectedOutput = document.getElementById('protectedOutput');
    
    // Safe output - HTML encoded
    const safeOutput = input
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#x27;');
    
    protectedOutput.innerHTML = `
        <h6>Protected Output (HTML Encoded):</h6>
        <div class="output-content">
            ${safeOutput}
        </div>
        <div class="alert alert-success mt-2">
            <i class="fas fa-shield-alt me-2"></i>
            This output is protected from XSS attacks!
        </div>
    `;
    
    showToast('Safe XSS protection demonstrated', 'success');
}

function sanitizeInput() {
    const input = document.getElementById('sanitizeInput').value;
    const resultDiv = document.getElementById('sanitizeResult');
    
    // Remove potentially dangerous characters
    const sanitized = input
        .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
        .replace(/<[^>]*>/g, '')
        .replace(/javascript:/gi, '')
        .replace(/on\w+\s*=/gi, '');
    
    resultDiv.innerHTML = `
        <strong>Original:</strong> ${input}<br>
        <strong>Sanitized:</strong> ${sanitized}
    `;
}

function encodeOutput() {
    const input = document.getElementById('encodeInput').value;
    const resultDiv = document.getElementById('encodeResult');
    
    const encoded = input
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#x27;');
    
    resultDiv.innerHTML = `
        <strong>Original:</strong> ${input}<br>
        <strong>Encoded:</strong> ${encoded}
    `;
}

function validateCSP() {
    const cspHeader = `default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline';`;
    
    showModal('CSP Validation', `
        <h6>Content Security Policy Analysis:</h6>
        <div class="csp-analysis">
            <div class="csp-rule">
                <span class="badge bg-success">✓</span>
                <strong>default-src 'self'</strong> - Good: Restricts resources to same origin
            </div>
            <div class="csp-rule">
                <span class="badge bg-warning">⚠</span>
                <strong>script-src 'unsafe-inline'</strong> - Warning: Allows inline scripts
            </div>
            <div class="csp-rule">
                <span class="badge bg-warning">⚠</span>
                <strong>style-src 'unsafe-inline'</strong> - Warning: Allows inline styles
            </div>
        </div>
        <div class="alert alert-info mt-3">
            <strong>Recommendation:</strong> Consider removing 'unsafe-inline' and using nonces or hashes for better security.
        </div>
    `);
}

// SQL Injection Demo
function initializeSQLDemo() {
    updateSQLDemo();
}

function updateSQLDemo() {
    const username = document.getElementById('username')?.value || '';
    const password = document.getElementById('password')?.value || '';
    const sqlQuery = document.getElementById('sqlQuery');
    
    if (sqlQuery) {
        sqlQuery.innerHTML = `<code>SELECT * FROM users WHERE username = '${username}' AND password = '${password}'</code>`;
    }
}

function demonstrateSQLInjection() {
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const sqlQuery = document.getElementById('sqlQuery');
    const queryResult = document.getElementById('queryResult');
    
    // Vulnerable query construction
    const vulnerableQuery = `SELECT * FROM users WHERE username = '${username}' AND password = '${password}'`;
    
    sqlQuery.innerHTML = `<code>${vulnerableQuery}</code>`;
    
    // Simulate SQL injection detection
    const hasSQLInjection = /['";]|--|\bOR\b|\bUNION\b|\bDROP\b|\bDELETE\b|\bINSERT\b|\bUPDATE\b/i.test(username + password);
    
    if (hasSQLInjection) {
        queryResult.innerHTML = `
            <div class="alert alert-danger">
                <i class="fas fa-exclamation-triangle me-2"></i>
                <strong>SQL Injection Detected!</strong><br>
                This query is vulnerable and could compromise the database.
            </div>
        `;
    } else {
        queryResult.innerHTML = `
            <div class="alert alert-info">
                <i class="fas fa-info-circle me-2"></i>
                Query executed (simulation). In a real application, this would be vulnerable to SQL injection.
            </div>
        `;
    }
    
    showToast('Vulnerable SQL query demonstrated', 'warning');
}

function demonstrateSafeSQL() {
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const sqlQuery = document.getElementById('sqlQuery');
    const queryResult = document.getElementById('queryResult');
    
    // Safe parameterized query
    const safeQuery = `SELECT * FROM users WHERE username = ? AND password = ?`;
    
    sqlQuery.innerHTML = `<code>${safeQuery}</code>`;
    
    queryResult.innerHTML = `
        <div class="alert alert-success">
            <i class="fas fa-shield-alt me-2"></i>
            <strong>Protected Query!</strong><br>
            Parameters: ['${username}', '${password}']<br>
            This query uses prepared statements and is safe from SQL injection.
        </div>
    `;
    
    showToast('Safe SQL query demonstrated', 'success');
}

function validateSQLInput() {
    const input = document.getElementById('validateInput').value;
    const resultDiv = document.getElementById('validationResult');
    
    const dangerousPatterns = [
        { pattern: /['";]/g, description: 'SQL quotes detected' },
        { pattern: /--/g, description: 'SQL comment detected' },
        { pattern: /\bOR\b/gi, description: 'OR operator detected' },
        { pattern: /\bUNION\b/gi, description: 'UNION statement detected' },
        { pattern: /\bDROP\b/gi, description: 'DROP statement detected' },
        { pattern: /\bDELETE\b/gi, description: 'DELETE statement detected' }
    ];
    
    const violations = dangerousPatterns.filter(p => p.pattern.test(input));
    
    if (violations.length === 0) {
        resultDiv.innerHTML = `
            <div class="alert alert-success">
                <i class="fas fa-check-circle me-2"></i>
                Input appears safe from SQL injection
            </div>
        `;
    } else {
        resultDiv.innerHTML = `
            <div class="alert alert-danger">
                <i class="fas fa-exclamation-triangle me-2"></i>
                <strong>Potential SQL injection detected:</strong>
                <ul class="mt-2 mb-0">
                    ${violations.map(v => `<li>${v.description}</li>`).join('')}
                </ul>
            </div>
        `;
    }
}

// Security Audit
function initializeSecurityAudit() {
    // Initialize security dashboard
    updateSecurityDashboard();
}

function startSecurityScan() {
    const url = document.getElementById('scanUrl').value;
    const scanType = document.getElementById('scanType').value;
    const progressDiv = document.getElementById('scanProgress');
    const resultsDiv = document.getElementById('scanResults');
    const progressBar = document.getElementById('progressBar');
    const currentScan = document.getElementById('currentScan');
    
    if (!url) {
        showToast('Please enter a URL to scan', 'warning');
        return;
    }
    
    // Show progress
    progressDiv.style.display = 'block';
    resultsDiv.innerHTML = '';
    
    const scanSteps = [
        'Initializing security scan...',
        'Checking SSL certificate...',
        'Analyzing security headers...',
        'Testing for XSS vulnerabilities...',
        'Checking for SQL injection...',
        'Scanning for malware...',
        'Generating security report...'
    ];
    
    let currentStep = 0;
    const stepInterval = setInterval(() => {
        if (currentStep < scanSteps.length) {
            currentScan.textContent = scanSteps[currentStep];
            progressBar.style.width = `${((currentStep + 1) / scanSteps.length) * 100}%`;
            currentStep++;
        } else {
            clearInterval(stepInterval);
            completeScan();
        }
    }, 1000);
}

function completeScan() {
    const progressDiv = document.getElementById('scanProgress');
    const resultsDiv = document.getElementById('scanResults');
    
    progressDiv.style.display = 'none';
    
    // Generate mock scan results
    const results = [
        { 
            type: 'SSL Certificate', 
            severity: 'low', 
            status: 'Valid certificate found',
            details: 'SSL certificate is valid and properly configured'
        },
        { 
            type: 'Security Headers', 
            severity: 'medium', 
            status: 'Missing security headers',
            details: 'Consider adding X-Frame-Options, X-Content-Type-Options headers'
        },
        { 
            type: 'XSS Protection', 
            severity: 'low', 
            status: 'XSS protection enabled',
            details: 'X-XSS-Protection header is present and configured'
        },
        { 
            type: 'SQL Injection', 
            severity: 'high', 
            status: 'Potential vulnerability detected',
            details: 'Input validation may be insufficient on login form'
        },
        { 
            type: 'HTTPS Redirect', 
            severity: 'critical', 
            status: 'No HTTPS redirect',
            details: 'Site should redirect HTTP traffic to HTTPS'
        }
    ];
    
    resultsDiv.innerHTML = `
        <h6>Security Scan Results</h6>
        ${results.map(result => `
            <div class="result-item ${result.severity}">
                <div class="d-flex justify-content-between align-items-start">
                    <div>
                        <strong>${result.type}</strong>
                        <div class="result-status">${result.status}</div>
                        <small class="text-muted">${result.details}</small>
                    </div>
                    <span class="result-severity ${result.severity}">${result.severity}</span>
                </div>
            </div>
        `).join('')}
        
        <div class="scan-summary mt-4">
            <div class="alert alert-info">
                <h6><i class="fas fa-chart-bar me-2"></i>Scan Summary</h6>
                <div class="row">
                    <div class="col-3 text-center">
                        <div class="h4 text-danger">1</div>
                        <small>Critical</small>
                    </div>
                    <div class="col-3 text-center">
                        <div class="h4 text-warning">1</div>
                        <small>High</small>
                    </div>
                    <div class="col-3 text-center">
                        <div class="h4 text-info">1</div>
                        <small>Medium</small>
                    </div>
                    <div class="col-3 text-center">
                        <div class="h4 text-success">2</div>
                        <small>Low</small>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    showToast('Security scan completed', 'success');
}

function updateSecurityDashboard() {
    // Update security metrics
    const scoreElement = document.querySelector('.score-circle');
    if (scoreElement) {
        const score = scoreElement.dataset.score;
        scoreElement.style.background = `conic-gradient(var(--success-color) 0deg ${score * 3.6}deg, var(--light-color) ${score * 3.6}deg 360deg)`;
    }
}

// Authentication
function showLoginModal() {
    const loginModal = new bootstrap.Modal(document.getElementById('loginModal'));
    loginModal.show();
}

function performLogin() {
    const username = document.getElementById('loginUsername').value;
    const password = document.getElementById('loginPassword').value;
    
    if (!username || !password) {
        showToast('Please enter both username and password', 'warning');
        return;
    }
    
    // Simulate authentication
    setTimeout(() => {
        currentUser = { username, role: 'admin' };
        sessionData = {
            id: 'sess_' + Math.random().toString(36).substr(2, 9),
            loginTime: new Date(),
            lastActivity: new Date(),
            expiry: new Date(Date.now() + 30 * 60 * 1000) // 30 minutes
        };
        
        updateUserInfo();
        updateSessionDisplay();
        bootstrap.Modal.getInstance(document.getElementById('loginModal')).hide();
        showToast(`Welcome, ${username}!`, 'success');
        
        // Clear form
        document.getElementById('loginForm').reset();
    }, 1000);
}

function updateUserInfo() {
    const userInfo = document.getElementById('userInfo');
    
    if (currentUser) {
        userInfo.innerHTML = `
            <div class="dropdown">
                <button class="btn btn-outline-light btn-sm dropdown-toggle" type="button" data-bs-toggle="dropdown">
                    <i class="fas fa-user me-1"></i>
                    ${currentUser.username}
                </button>
                <ul class="dropdown-menu">
                    <li><a class="dropdown-item" href="#" onclick="showProfile()">
                        <i class="fas fa-user me-2"></i>Profile
                    </a></li>
                    <li><a class="dropdown-item" href="#" onclick="showSection('authentication')">
                        <i class="fas fa-cog me-2"></i>Security Settings
                    </a></li>
                    <li><hr class="dropdown-divider"></li>
                    <li><a class="dropdown-item" href="#" onclick="performLogout()">
                        <i class="fas fa-sign-out-alt me-2"></i>Logout
                    </a></li>
                </ul>
            </div>
        `;
    } else {
        userInfo.innerHTML = `
            <button class="btn btn-outline-light btn-sm" onclick="showLoginModal()">
                <i class="fas fa-sign-in-alt me-1"></i>
                Login
            </button>
        `;
    }
}

function performLogout() {
    currentUser = null;
    sessionData = { id: null, loginTime: null, lastActivity: null, expiry: null };
    updateUserInfo();
    updateSessionDisplay();
    showToast('Logged out successfully', 'info');
}

function showProfile() {
    if (!currentUser) return;
    
    showModal('User Profile', `
        <div class="profile-info">
            <h6>Account Information</h6>
            <table class="table table-sm">
                <tbody>
                    <tr>
                        <td>Username:</td>
                        <td><strong>${currentUser.username}</strong></td>
                    </tr>
                    <tr>
                        <td>Role:</td>
                        <td><span class="badge bg-primary">${currentUser.role}</span></td>
                    </tr>
                    <tr>
                        <td>2FA Status:</td>
                        <td><span class="badge bg-success">Enabled</span></td>
                    </tr>
                    <tr>
                        <td>Last Login:</td>
                        <td>${sessionData.loginTime ? sessionData.loginTime.toLocaleString() : 'N/A'}</td>
                    </tr>
                </tbody>
            </table>
        </div>
    `);
}

// Security Monitoring
function startSecurityMonitoring() {
    // Simulate real-time security monitoring
    setInterval(() => {
        sessionData.lastActivity = new Date();
        updateSessionDisplay();
    }, 30000); // Update every 30 seconds
}

function updateSecurityStatus() {
    const statusElement = document.getElementById('securityStatus');
    if (statusElement) {
        // Randomly simulate status changes for demo
        const statuses = [
            { text: 'Secure', class: 'bg-success', icon: 'fa-shield-alt' },
            { text: 'Monitor', class: 'bg-warning', icon: 'fa-exclamation-triangle' },
            { text: 'Alert', class: 'bg-danger', icon: 'fa-exclamation-circle' }
        ];
        
        const currentStatus = statuses[0]; // Default to secure
        statusElement.className = `badge ${currentStatus.class}`;
        statusElement.innerHTML = `<i class="fas ${currentStatus.icon} me-1"></i>${currentStatus.text}`;
    }
}

function loadSecurityStats() {
    // Animate counters
    animateCounter('securityScore', 98);
    animateCounter('authenticatedUsers', 1234);
    animateCounter('blockedThreats', 5678);
    animateCounter('encryptedSessions', 99.9);
}

function animateCounter(elementId, targetValue) {
    const element = document.getElementById(elementId);
    if (!element) return;
    
    let currentValue = 0;
    const increment = targetValue / 50;
    const timer = setInterval(() => {
        currentValue += increment;
        if (currentValue >= targetValue) {
            currentValue = targetValue;
            clearInterval(timer);
        }
        
        if (elementId === 'encryptedSessions') {
            element.textContent = `${currentValue.toFixed(1)}%`;
        } else if (elementId === 'securityScore') {
            element.textContent = `${Math.round(currentValue)}%`;
        } else {
            element.textContent = Math.round(currentValue).toLocaleString();
        }
    }, 50);
}

// SSL Certificate Check
function checkSSLStatus() {
    showModal('SSL Certificate Status', `
        <div class="ssl-status">
            <div class="ssl-info">
                <h6><i class="fas fa-certificate me-2 text-success"></i>SSL Certificate Information</h6>
                <table class="table table-sm">
                    <tbody>
                        <tr>
                            <td>Status:</td>
                            <td><span class="badge bg-success">Valid</span></td>
                        </tr>
                        <tr>
                            <td>Issued To:</td>
                            <td>*.example.com</td>
                        </tr>
                        <tr>
                            <td>Issued By:</td>
                            <td>Let's Encrypt Authority X3</td>
                        </tr>
                        <tr>
                            <td>Valid From:</td>
                            <td>January 1, 2024</td>
                        </tr>
                        <tr>
                            <td>Valid Until:</td>
                            <td>April 1, 2024</td>
                        </tr>
                        <tr>
                            <td>Encryption:</td>
                            <td>RSA 2048-bit</td>
                        </tr>
                    </tbody>
                </table>
            </div>
            <div class="ssl-recommendations mt-3">
                <h6>Recommendations:</h6>
                <ul class="list-unstyled">
                    <li><i class="fas fa-check text-success me-2"></i>Certificate is valid and trusted</li>
                    <li><i class="fas fa-check text-success me-2"></i>Strong encryption algorithm used</li>
                    <li><i class="fas fa-info text-info me-2"></i>Consider certificate renewal before expiry</li>
                </ul>
            </div>
        </div>
    `);
}

// Utility Functions
function showModal(title, content) {
    // Create dynamic modal
    const modalHtml = `
        <div class="modal fade" id="dynamicModal" tabindex="-1">
            <div class="modal-dialog">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">${title}</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        ${content}
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Remove existing dynamic modal
    const existingModal = document.getElementById('dynamicModal');
    if (existingModal) {
        existingModal.remove();
    }
    
    // Add new modal
    document.body.insertAdjacentHTML('beforeend', modalHtml);
    const modal = new bootstrap.Modal(document.getElementById('dynamicModal'));
    modal.show();
    
    // Clean up after modal is hidden
    document.getElementById('dynamicModal').addEventListener('hidden.bs.modal', function() {
        this.remove();
    });
}

function showToast(message, type = 'info') {
    const toastContainer = document.querySelector('.toast-container');
    if (!toastContainer) return;
    
    const toastId = 'toast-' + Date.now();
    const toastHtml = `
        <div class="toast toast-${type}" role="alert" id="${toastId}">
            <div class="toast-header">
                <i class="fas fa-${getToastIcon(type)} me-2"></i>
                <strong class="me-auto">SecureWeb Pro</strong>
                <small>now</small>
                <button type="button" class="btn-close" data-bs-dismiss="toast"></button>
            </div>
            <div class="toast-body">
                ${message}
            </div>
        </div>
    `;
    
    toastContainer.insertAdjacentHTML('beforeend', toastHtml);
    
    const toastElement = document.getElementById(toastId);
    const toast = new bootstrap.Toast(toastElement);
    toast.show();
    
    // Remove toast element after it's hidden
    toastElement.addEventListener('hidden.bs.toast', () => {
        toastElement.remove();
    });
}

function getToastIcon(type) {
    switch(type) {
        case 'success': return 'check-circle';
        case 'warning': return 'exclamation-triangle';
        case 'error': return 'times-circle';
        default: return 'info-circle';
    }
}

function copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
        showToast('Copied to clipboard!', 'success');
    }).catch(() => {
        showToast('Failed to copy to clipboard', 'error');
    });
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Quick access functions for sidebar tools
function showPasswordGenerator() {
    showSection('authentication');
    setTimeout(() => {
        document.getElementById('passwordInput')?.focus();
    }, 300);
}

function showHashGenerator() {
    showSection('authentication');
    setTimeout(() => {
        document.getElementById('hashInput')?.focus();
    }, 300);
}

function showEncryptionTool() {
    showSection('encryption');
    setTimeout(() => {
        document.getElementById('plainText')?.focus();
    }, 300);
}

function showVulnerabilityScanner() {
    showSection('security-audit');
    setTimeout(() => {
        document.getElementById('scanUrl')?.focus();
    }, 300);
}

// Initialize section-specific demos
function initializeAuthenticationDemo() {
    updateSessionDisplay();
}

function initializeEncryptionDemo() {
    // Clear any existing data
    document.getElementById('plainText').value = '';
    document.getElementById('encryptedText').value = '';
    document.getElementById('encryptionKey').value = '';
}

console.log('SecureWeb Pro Security system initialized successfully!');
console.log('Made by Hitansh Parikh - 23CS054');