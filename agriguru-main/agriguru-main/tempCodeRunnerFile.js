
class AgriGuruChatbot {
    constructor() {
        this.isOpen = false;
        this.init();
    }

    init() {
        // Create chatbot HTML structure
        this.createChatbotHTML();
        
        // Add event listeners
        this.addEventListeners();
        
        // Load chat history if exists
        this.loadChatHistory();
    }

    createChatbotHTML() {
        const chatbotHTML = `
            <div id="agriGuruChatbot" class="agri-chatbot-container">
                <div class="agri-chatbot-header">
                    <h3>AgriGuru Assistant</h3>
                    <button id="agriChatbotClose" class="agri-chatbot-close">
                        <span class="material-symbols-outlined">close</span>
                    </button>
                </div>
                <div id="agriChatbotMessages" class="agri-chatbot-messages">
                    <div class="agri-chatbot-message bot">
                        <div class="agri-chatbot-avatar">
                            <span class="material-symbols-outlined">grass</span>
                        </div>
                        <div class="agri-chatbot-text">
                            <p>Hello! I'm your AgriGuru assistant. How can I help with your farming questions today?</p>
                        </div>
                    </div>
                </div>
                <div class="agri-chatbot-input-container">
                    <input type="text" id="agriChatbotInput" placeholder="Ask about crops, diseases, weather..." class="agri-chatbot-input">
                    <button id="agriChatbotSend" class="agri-chatbot-send">
                        <span class="material-symbols-outlined">send</span>
                    </button>
                </div>
            </div>
            <button id="agriChatbotToggle" class="agri-chatbot-toggle">
                <span class="material-symbols-outlined">chat</span>
            </button>
        `;
        
        // Append to body
        document.body.insertAdjacentHTML('beforeend', chatbotHTML);
    }

    addEventListeners() {
        // Toggle chatbot
        document.getElementById('agriChatbotToggle').addEventListener('click', () => {
            this.toggleChatbot();
        });

        // Close chatbot
        document.getElementById('agriChatbotClose').addEventListener('click', () => {
            this.toggleChatbot();
        });

        // Send message on button click
        document.getElementById('agriChatbotSend').addEventListener('click', () => {
            this.sendMessage();
        });

        // Send message on Enter key
        document.getElementById('agriChatbotInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.sendMessage();
            }
        });
    }

    toggleChatbot() {
        this.isOpen = !this.isOpen;
        const chatbot = document.getElementById('agriGuruChatbot');
        
        if (this.isOpen) {
            chatbot.classList.add('active');
            document.getElementById('agriChatbotInput').focus();
        } else {
            chatbot.classList.remove('active');
        }
    }

    sendMessage() {
        const input = document.getElementById('agriChatbotInput');
        const message = input.value.trim();
        
        if (message === '') return;
        
        // Add user message
        this.addMessage(message, 'user');
        
        // Clear input
        input.value = '';
        
        // Process message and get response
        this.processMessage(message);
    }

    addMessage(message, sender) {
        const messagesContainer = document.getElementById('agriChatbotMessages');
        const messageDiv = document.createElement('div');
        messageDiv.className = `agri-chatbot-message ${sender}`;
        
        if (sender === 'user') {
            messageDiv.innerHTML = `
                <div class="agri-chatbot-text">
                    <p>${this.escapeHtml(message)}</p>
                </div>
                <div class="agri-chatbot-avatar">
                    <span class="material-symbols-outlined">person</span>
                </div>
            `;
        } else {
            messageDiv.innerHTML = `
                <div class="agri-chatbot-avatar">
                    <span class="material-symbols-outlined">grass</span>
                </div>
                <div class="agri-chatbot-text">
                    <p>${this.escapeHtml(message)}</p>
                </div>
            `;
        }
        
        messagesContainer.appendChild(messageDiv);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
        
        // Save to chat history
        this.saveChatHistory();
    }

    processMessage(message) {
        // Show typing indicator
        this.showTypingIndicator();
        
        // Simulate AI processing delay
        setTimeout(() => {
            // Remove typing indicator
            this.hideTypingIndicator();
            
            // Get response based on message
            const response = this.generateResponse(message);
            
            // Add bot response
            this.addMessage(response, 'bot');
        }, 1000);
    }

    showTypingIndicator() {
        const messagesContainer = document.getElementById('agriChatbotMessages');
        const typingDiv = document.createElement('div');
        typingDiv.id = 'agriChatbotTyping';
        typingDiv.className = 'agri-chatbot-message bot agri-typing-indicator';
        typingDiv.innerHTML = `
            <div class="agri-chatbot-avatar">
                <span class="material-symbols-outlined">grass</span>
            </div>
            <div class="agri-chatbot-text">
                <div class="agri-typing-dots">
                    <span></span>
                    <span></span>
                    <span></span>
                </div>
            </div>
        `;
        
        messagesContainer.appendChild(typingDiv);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    hideTypingIndicator() {
        const typingIndicator = document.getElementById('agriChatbotTyping');
        if (typingIndicator) {
            typingIndicator.remove();
        }
    }

    generateResponse(message) {
        const lowerMessage = message.toLowerCase();
        
        // Simple response logic - you can expand this with more sophisticated AI later
        if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey')) {
            return "Hello! How can I assist with your farming needs today?";
        } else if (lowerMessage.includes('crop') || lowerMessage.includes('plant')) {
            return "I can help with crop recommendations! Visit our Crop Recommendation page for personalized suggestions based on your soil and location.";
        } else if (lowerMessage.includes('disease') || lowerMessage.includes('pest')) {
            return "For disease detection, use our Disease Detection tool. You can upload images of affected plants for analysis.";
        } else if (lowerMessage.includes('weather') || lowerMessage.includes('rain')) {
            return "Check the Weather section for detailed forecasts and alerts that can help plan your farming activities.";
        } else if (lowerMessage.includes('price') || lowerMessage.includes('market')) {
            return "Our Market Prices section provides real-time information on crop prices across different markets.";
        } else if (lowerMessage.includes('thank')) {
            return "You're welcome! Is there anything else you'd like to know about farming?";
        } else if (lowerMessage.includes('bye') || lowerMessage.includes('goodbye')) {
            return "Goodbye! Happy farming! Feel free to come back with more questions.";
        } else {
            return "I'm here to help with farming-related questions about crops, diseases, weather, and market prices. What would you like to know?";
        }
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    saveChatHistory() {
        const messages = document.getElementById('agriChatbotMessages').innerHTML;
        localStorage.setItem('agriGuruChatHistory', messages);
    }

    loadChatHistory() {
        const savedHistory = localStorage.getItem('agriGuruChatHistory');
        if (savedHistory) {
            document.getElementById('agriChatbotMessages').innerHTML = savedHistory;
            document.getElementById('agriChatbotMessages').scrollTop = document.getElementById('agriChatbotMessages').scrollHeight;
        }
    }
}

// Initialize chatbot when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new AgriGuruChatbot();
});