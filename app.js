// Application State
let contacts = [];
let selectedSendMethod = null;
let uploadedFile = null;

// Initialize App
document.addEventListener('DOMContentLoaded', function() {
    loadContacts();
    loadHistory();
    setupTabs();
    setupDragDrop();
});

// Tab Navigation
function setupTabs() {
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const tabId = btn.getAttribute('data-tab');
            
            tabBtns.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));
            
            btn.classList.add('active');
            document.getElementById(tabId).classList.add('active');
            
            if (tabId === 'compose') {
                updateRecipientSelect();
            }
        });
    });
}

// Contact Management
function loadContacts() {
    const saved = localStorage.getItem('quickshare_contacts');
    if (saved) {
        contacts = JSON.parse(saved);
    } else {
        // Sample contacts
        contacts = [
            { id: 1, name: 'Jean Dupont', phone: '+33612345678', email: 'jean@email.com' },
            { id: 2, name: 'Marie Martin', phone: '+33698765432', email: 'marie@email.com' },
            { id: 3, name: 'Pierre Durand', phone: '+33687654321', email: 'pierre@email.com' }
        ];
        saveContacts();
    }
    renderContacts();
}

function saveContacts() {
    localStorage.setItem('quickshare_contacts', JSON.stringify(contacts));
}

function renderContacts(filter = '') {
    const container = document.getElementById('contactsList');
    const filtered = contacts.filter(c => 
        c.name.toLowerCase().includes(filter.toLowerCase()) ||
        c.phone.includes(filter) ||
        c.email.toLowerCase().includes(filter.toLowerCase())
    );
    
    container.innerHTML = filtered.map(contact => `
        <div class="contact-card">
            <h3><i class="fas fa-user-circle"></i> ${escapeHtml(contact.name)}</h3>
            <p><i class="fas fa-phone"></i> ${escapeHtml(contact.phone)}</p>
            <p><i class="fas fa-envelope"></i> ${escapeHtml(contact.email)}</p>
            <div class="contact-actions">
                <button class="btn-whatsapp" onclick="quickSend('${contact.id}', 'whatsapp')">
                    <i class="fab fa-whatsapp"></i> WhatsApp
                </button>
                <button class="btn-sms" onclick="quickSend('${contact.id}', 'sms')">
                    <i class="fas fa-sms"></i> SMS
                </button>
                <button class="btn-email" onclick="quickSend('${contact.id}', 'email')">
                    <i class="fas fa-envelope"></i> Email
                </button>
                <button class="btn-delete" onclick="deleteContact('${contact.id}')">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </div>
    `).join('');
}

function searchContacts() {
    const query = document.getElementById('searchContact').value;
    renderContacts(query);
}

function addContact(event) {
    event.preventDefault();
    
    const name = document.getElementById('contactName').value;
    const phone = document.getElementById('contactPhone').value;
    const email = document.getElementById('contactEmail').value;
    
    const newContact = {
        id: Date.now().toString(),
        name,
        phone,
        email
    };
    
    contacts.push(newContact);
    saveContacts();
    renderContacts();
    closeModal('addContactModal');
    event.target.reset();
    
    showNotification('Contact ajouté avec succès!');
}

function deleteContact(id) {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce contact?')) {
        contacts = contacts.filter(c => c.id !== id);
        saveContacts();
        renderContacts();
        showNotification('Contact supprimé!');
    }
}

function importContacts() {
    const data = document.getElementById('importData').value.trim();
    if (!data) {
        alert('Veuillez entrer des données CSV');
        return;
    }
    
    const lines = data.split('\n');
    let count = 0;
    
    lines.forEach(line => {
        const parts = line.split(',').map(p => p.trim());
        if (parts.length >= 2) {
            const contact = {
                id: Date.now().toString() + count,
                name: parts[0],
                phone: parts[1],
                email: parts[2] || ''
            };
            contacts.push(contact);
            count++;
        }
    });
    
    saveContacts();
    renderContacts();
    closeModal('importModal');
    showNotification(`${count} contact(s) importé(s)!`);
}

// File Handling
function setupDragDrop() {
    const dropZone = document.querySelector('.file-upload');
    
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, preventDefaults, false);
    });
    
    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }
    
    ['dragenter', 'dragover'].forEach(eventName => {
        dropZone.addEventListener(eventName, () => {
            dropZone.style.borderColor = '#667eea';
            dropZone.style.background = '#f8f9fa';
        });
    });
    
    ['dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, () => {
            dropZone.style.borderColor = '#e9ecef';
            dropZone.style.background = 'transparent';
        });
    });
    
    dropZone.addEventListener('drop', (e) => {
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            handleFile(files[0]);
        }
    });
}

function handleFileSelect(event) {
    const file = event.target.files[0];
    if (file) {
        handleFile(file);
    }
}

function handleFile(file) {
    uploadedFile = file;
    const fileInfo = document.getElementById('fileInfo');
    fileInfo.innerHTML = `
        <i class="fas fa-file"></i>
        <strong>${escapeHtml(file.name)}</strong><br>
        <small>${formatFileSize(file.size)}</small>
    `;
}

function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// Send Method Selection
function selectSendMethod(method) {
    selectedSendMethod = method;
    
    document.querySelectorAll('.send-option').forEach(opt => {
        opt.classList.remove('selected');
    });
    
    document.querySelector(`.send-option.${method}`).classList.add('selected');
}

// Update Recipient Select
function updateRecipientSelect() {
    const select = document.getElementById('recipientSelect');
    select.innerHTML = contacts.map(contact => `
        <option value="${contact.id}">${escapeHtml(contact.name)} - ${escapeHtml(contact.phone)}</option>
    `).join('');
}

// Quick Send from Contact Card
function quickSend(contactId, method) {
    const contact = contacts.find(c => c.id === contactId);
    if (!contact) return;
    
    const message = prompt('Votre message:');
    if (message === null) return;
    
    sendViaMethod(method, contact, message);
}

// Send Message
function sendMessage() {
    const recipientSelect = document.getElementById('recipientSelect');
    const selectedIds = Array.from(recipientSelect.selectedOptions).map(opt => opt.value);
    const message = document.getElementById('messageText').value;
    
    if (selectedIds.length === 0) {
        alert('Veuillez sélectionner au moins un destinataire');
        return;
    }
    
    if (!message && !uploadedFile) {
        alert('Veuillez entrer un message ou sélectionner un fichier');
        return;
    }
    
    if (!selectedSendMethod) {
        alert('Veuillez sélectionner une méthode d\'envoi');
        return;
    }
    
    selectedIds.forEach(id => {
        const contact = contacts.find(c => c.id === id);
        if (contact) {
            sendViaMethod(selectedSendMethod, contact, message);
        }
    });
    
    // Reset form
    document.getElementById('messageText').value = '';
    document.getElementById('fileInput').value = '';
    uploadedFile = null;
    document.getElementById('fileInfo').innerHTML = `
        <i class="fas fa-cloud-upload-alt"></i>
        <span>Cliquez ou glissez un fichier ici</span>
    `;
}

function sendViaMethod(method, contact, message) {
    let url = '';
    let text = encodeURIComponent(message || '');
    
    switch(method) {
        case 'whatsapp':
            const phone = contact.phone.replace(/[^0-9]/g, '');
            url = `https://wa.me/${phone}?text=${text}`;
            break;
            
        case 'sms':
            url = `sms:${contact.phone}?body=${text}`;
            break;
            
        case 'email':
            const subject = encodeURIComponent('Message de QuickShare');
            url = `mailto:${contact.email}?subject=${subject}&body=${text}`;
            break;
    }
    
    if (url) {
        window.open(url, '_blank');
        addToHistory(contact, method, message, 'success');
    }
}

// History Management
function loadHistory() {
    const saved = localStorage.getItem('quickshare_history');
    if (saved) {
        const history = JSON.parse(saved);
        renderHistory(history);
    }
}

function addToHistory(contact, method, message, status) {
    const historyItem = {
        id: Date.now(),
        contactName: contact.name,
        method,
        message,
        status,
        timestamp: new Date().toISOString()
    };
    
    let history = [];
    const saved = localStorage.getItem('quickshare_history');
    if (saved) {
        history = JSON.parse(saved);
    }
    
    history.unshift(historyItem);
    history = history.slice(0, 50); // Keep last 50 items
    
    localStorage.setItem('quickshare_history', JSON.stringify(history));
    renderHistory(history);
}

function renderHistory(history) {
    const container = document.getElementById('historyList');
    
    if (history.length === 0) {
        container.innerHTML = '<p style="text-align:center;color:#6c757d;">Aucun historique</p>';
        return;
    }
    
    container.innerHTML = history.map(item => {
        const date = new Date(item.timestamp);
        const methodIcons = {
            whatsapp: '<i class="fab fa-whatsapp"></i>',
            sms: '<i class="fas fa-sms"></i>',
            email: '<i class="fas fa-envelope"></i>'
        };
        
        return `
            <div class="history-item ${item.status}">
                <h4>${methodIcons[item.method]} ${escapeHtml(item.contactName)}</h4>
                <p><strong>Méthode:</strong> ${item.method.toUpperCase()}</p>
                <p><strong>Message:</strong> ${escapeHtml(item.message || '(fichier joint)')}</p>
                <p class="timestamp">${date.toLocaleDateString()} ${date.toLocaleTimeString()}</p>
            </div>
        `;
    }).join('');
}

function clearHistory() {
    if (confirm('Êtes-vous sûr de vouloir effacer l\'historique?')) {
        localStorage.removeItem('quickshare_history');
        renderHistory([]);
        showNotification('Historique effacé!');
    }
}

// Modal Functions
function openModal(modalId) {
    document.getElementById(modalId).style.display = 'block';
}

function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

// Close modal when clicking outside
window.onclick = function(event) {
    if (event.target.classList.contains('modal')) {
        event.target.style.display = 'none';
    }
}

// Utility Functions
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function showNotification(message) {
    // Simple notification using alert for now
    // Could be enhanced with a toast notification system
    console.log('Notification:', message);
}

// Export Contacts
function exportContacts() {
    const csvContent = contacts.map(c => 
        `${c.name},${c.phone},${c.email}`
    ).join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'contacts_quickshare.csv';
    a.click();
    window.URL.revokeObjectURL(url);
}
