// Constants
const SYMBOLS = "!@#$%&*";
const CHARSET_DISPLAY = {
    letters: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
    digits: "0123456789",
    symbols: SYMBOLS
};

// DOM Elements
const lengthSlider = document.getElementById('length');
const lengthNumber = document.getElementById('lengthNumber');
const useLettersCheckbox = document.getElementById('useLetters');
const useDigitsCheckbox = document.getElementById('useDigits');
const useSymbolsCheckbox = document.getElementById('useSymbols');
const generateBtn = document.getElementById('generateBtn');
const passwordOutput = document.getElementById('passwordOutput');
const copyBtn = document.getElementById('copyBtn');
const entropyValue = document.getElementById('entropyValue');
const strengthBar = document.getElementById('strengthBar');
const strengthLabel = document.getElementById('strengthLabel');
const messageDiv = document.getElementById('message');

// Event Listeners
lengthSlider.addEventListener('input', (e) => {
    lengthNumber.value = e.target.value;
    generatePassword();
});

lengthNumber.addEventListener('input', (e) => {
    const value = parseInt(e.target.value);
    if (value >= 4 && value <= 50) {
        lengthSlider.value = value;
        generatePassword();
    }
});

lengthNumber.addEventListener('blur', (e) => {
    const value = parseInt(e.target.value);
    if (isNaN(value) || value < 4) {
        e.target.value = 4;
        lengthSlider.value = 4;
    } else if (value > 50) {
        e.target.value = 50;
        lengthSlider.value = 50;
    }
    generatePassword();
});

useLettersCheckbox.addEventListener('change', generatePassword);
useDigitsCheckbox.addEventListener('change', generatePassword);
useSymbolsCheckbox.addEventListener('change', generatePassword);

generateBtn.addEventListener('click', generatePassword);

copyBtn.addEventListener('click', copyToClipboard);

// Functions

/**
 * Build character set based on selected options
 */
function buildCharset() {
    let charset = "";
    if (useLettersCheckbox.checked) {
        charset += "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
    }
    if (useDigitsCheckbox.checked) {
        charset += "0123456789";
    }
    if (useSymbolsCheckbox.checked) {
        charset += SYMBOLS;
    }
    return charset;
}

/**
 * Generate a random password
 */
function generateRandomPassword(length, charset) {
    let password = "";
    for (let i = 0; i < length; i++) {
        password += charset.charAt(Math.floor(Math.random() * charset.length));
    }
    return password;
}

/**
 * Calculate entropy and strength label
 */
function estimateEntropy(length, charset) {
    const poolSize = new Set(charset.split('')).size;
    
    if (poolSize === 0) {
        return { entropy: 0.0, label: "No charset" };
    }
    
    const entropy = length * Math.log2(poolSize);
    
    let label;
    if (entropy < 28) {
        label = "Very weak";
    } else if (entropy < 36) {
        label = "Weak";
    } else if (entropy < 60) {
        label = "Reasonable";
    } else if (entropy < 128) {
        label = "Strong";
    } else {
        label = "Very strong";
    }
    
    return { entropy, label };
}

/**
 * Validate charset selection
 */
function validateCharset(charset) {
    if (charset.length === 0) {
        showMessage("Please select at least one character type!", "error");
        return false;
    }
    return true;
}

/**
 * Generate and display password
 */
function generatePassword() {
    const length = parseInt(lengthSlider.value);
    const charset = buildCharset();
    
    if (!validateCharset(charset)) {
        passwordOutput.value = "";
        updateStrengthDisplay(0, "-");
        clearMessage();
        return;
    }
    
    const password = generateRandomPassword(length, charset);
    const { entropy, label } = estimateEntropy(length, charset);
    
    passwordOutput.value = password;
    updateStrengthDisplay(entropy, label);
    clearMessage();
}

/**
 * Update strength meter and label
 */
function updateStrengthDisplay(entropy, label) {
    entropyValue.textContent = entropy.toFixed(1);
    strengthLabel.textContent = `Strength: ${label}`;
    
    // Remove all strength classes
    strengthBar.classList.remove('very-weak', 'weak', 'reasonable', 'strong', 'very-strong');
    
    // Add appropriate class
    if (entropy < 28) {
        strengthBar.classList.add('very-weak');
    } else if (entropy < 36) {
        strengthBar.classList.add('weak');
    } else if (entropy < 60) {
        strengthBar.classList.add('reasonable');
    } else if (entropy < 128) {
        strengthBar.classList.add('strong');
    } else {
        strengthBar.classList.add('very-strong');
    }
}

/**
 * Copy password to clipboard
 */
function copyToClipboard() {
    const password = passwordOutput.value;
    
    if (!password) {
        showMessage("Generate a password first!", "error");
        return;
    }
    
    // Use modern Clipboard API
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(password)
            .then(() => {
                showMessage("Password copied to clipboard! ✓", "success");
            })
            .catch(() => {
                // Fallback for older browsers
                fallbackCopy(password);
            });
    } else {
        // Fallback for older browsers
        fallbackCopy(password);
    }
}

/**
 * Fallback copy function for older browsers
 */
function fallbackCopy(text) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    document.body.appendChild(textarea);
    textarea.select();
    try {
        document.execCommand('copy');
        showMessage("Password copied to clipboard! ✓", "success");
    } catch (err) {
        showMessage("Failed to copy password", "error");
    }
    document.body.removeChild(textarea);
}

/**
 * Show message feedback
 */
function showMessage(text, type) {
    messageDiv.textContent = text;
    messageDiv.className = `message ${type}`;
    
    // Auto-hide success message after 2 seconds
    if (type === 'success') {
        setTimeout(clearMessage, 2000);
    }
}

/**
 * Clear message
 */
function clearMessage() {
    messageDiv.textContent = '';
    messageDiv.className = 'message';
}

// Initialize with a password on page load
window.addEventListener('DOMContentLoaded', () => {
    generatePassword();
});
