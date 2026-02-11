// chatbot.js
document.addEventListener('DOMContentLoaded', function() {
  // DOM elements
  const chatbotToggle = document.querySelector('.agri-chatbot-toggle');
  const chatbotContainer = document.querySelector('.agri-chatbot-container');
  const chatbotClose = document.querySelector('.agri-chatbot-close');
  const chatMessages = document.querySelector('.agri-chatbot-messages');
  const chatInput = document.querySelector('.agri-chatbot-input');
  const chatSend = document.querySelector('.agri-chatbot-send');
  const chatVoice = document.querySelector('.agri-chatbot-voice');
  const voiceStatus = document.querySelector('.agri-voice-status');
  
  // Speech recognition setup
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  let recognition = null;
  
  if (SpeechRecognition) {
    recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    
    recognition.onstart = function() {
      chatVoice.classList.add('listening');
      voiceStatus.classList.add('active');
    };
    
    recognition.onresult = function(event) {
      const transcript = event.results[0][0].transcript;
      chatInput.value = transcript;
      sendMessage();
    };
    
    recognition.onerror = function(event) {
      console.error('Speech recognition error', event.error);
      addMessage("I'm having trouble hearing you. Please try again or type your question.", 'bot');
      chatVoice.classList.remove('listening');
      voiceStatus.classList.remove('active');
    };
    
    recognition.onend = function() {
      chatVoice.classList.remove('listening');
      voiceStatus.classList.remove('active');
    };
  } else {
    // Browser doesn't support speech recognition
    chatVoice.style.display = 'none';
    addMessage("Your browser doesn't support voice recognition. Please type your questions.", 'bot');
  }
  
  // Toggle chatbot visibility
  chatbotToggle.addEventListener('click', () => {
    chatbotContainer.classList.toggle('active');
  });
  
  chatbotClose.addEventListener('click', () => {
    chatbotContainer.classList.remove('active');
  });
  
  // Voice input handler
  chatVoice.addEventListener('click', () => {
    if (recognition) {
      try {
        recognition.start();
      } catch (error) {
        console.error('Recognition error:', error);
        addMessage("I'm having trouble accessing the microphone. Please check your permissions.", 'bot');
      }
    }
  });
  
  // Send message function
  function sendMessage() {
    const message = chatInput.value.trim();
    if (message) {
      addMessage(message, 'user');
      chatInput.value = '';
      
      // Show typing indicator
      showTypingIndicator();
      
      // Process message and respond after a short delay
      setTimeout(() => {
        removeTypingIndicator();
        respondToMessage(message);
      }, 1500);
    }
  }
  
  // Send message on button click
  chatSend.addEventListener('click', sendMessage);
  
  // Send message on Enter key
  chatInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      sendMessage();
    }
  });
  
  // Add message to chat
  function addMessage(text, sender) {
    const messageElement = document.createElement('div');
    messageElement.classList.add('agri-chatbot-message', sender);
    
    const avatar = document.createElement('div');
    avatar.classList.add('agri-chatbot-avatar');
    
    // Set avatar icon based on sender
    if (sender === 'bot') {
      avatar.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>
        </svg>
      `;
    } else {
      avatar.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
          <circle cx="12" cy="7" r="4"></circle>
        </svg>
      `;
    }
    
    const textElement = document.createElement('div');
    textElement.classList.add('agri-chatbot-text');
    textElement.textContent = text;
    
    messageElement.appendChild(avatar);
    messageElement.appendChild(textElement);
    
    chatMessages.appendChild(messageElement);
    scrollToBottom();
  }
  
  // Show typing indicator
  function showTypingIndicator() {
    const typingElement = document.createElement('div');
    typingElement.classList.add('agri-chatbot-message', 'bot', 'agri-typing-indicator');
    typingElement.id = 'typing-indicator';
    
    const avatar = document.createElement('div');
    avatar.classList.add('agri-chatbot-avatar');
    avatar.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>
      </svg>
    `;
    
    const textElement = document.createElement('div');
    textElement.classList.add('agri-chatbot-text');
    
    const dotsElement = document.createElement('div');
    dotsElement.classList.add('agri-typing-dots');
    dotsElement.innerHTML = '<span></span><span></span><span></span>';
    
    textElement.appendChild(dotsElement);
    typingElement.appendChild(avatar);
    typingElement.appendChild(textElement);
    
    chatMessages.appendChild(typingElement);
    scrollToBottom();
  }
  
  // Remove typing indicator
  function removeTypingIndicator() {
    const typingIndicator = document.getElementById('typing-indicator');
    if (typingIndicator) {
      typingIndicator.remove();
    }
  }
  
  // Scroll to bottom of chat
  function scrollToBottom() {
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }
  
  // AI Response logic with expanded responses
  function respondToMessage(message) {
    const lowerMessage = message.toLowerCase();
    let response = '';
    
    // Greetings
    if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey') || lowerMessage.includes('hlo')) {
      response = "Hello there! I'm AgriGuru, your AI farming assistant. I can help you with crop advice, weather information, pest control, and much more. What would you like to know about today?";
    }
    // Farm status inquiries
    else if (lowerMessage.includes('how is my farm') || lowerMessage.includes('farm status') || lowerMessage.includes('farm condition') || lowerMessage.includes('check my farm')) {
      response = "Based on available data and current seasonal patterns, your farm should be in good condition. For a precise analysis, I would need:\n\n• Current crops and their growth stages\n• Recent weather conditions in your area\n• Soil moisture and nutrient levels\n• Any specific issues you've noticed\n\nYou can say something like 'I'm growing tomatoes and I've noticed yellow leaves' for more specific advice.";
    }
    // Crop advice
    else if (lowerMessage.includes('crop') || lowerMessage.includes('plant') || lowerMessage.includes('grow') || lowerMessage.includes('harvest')) {
      response = "I'd be happy to help with crop advice! The best crops depend on several factors:\n\n• Your soil type and pH level\n• Local climate and current season\n• Water availability and irrigation methods\n• Market demand and your experience level\n\nFor example, in most regions, this is a good time for tomatoes, cucumbers, and leafy greens. Would you like specific information about any particular crop?";
    }
    // Weather inquiries
    else if (lowerMessage.includes('weather') || lowerMessage.includes('rain') || lowerMessage.includes('temperature') || lowerMessage.includes('forecast')) {
      response = "Weather significantly impacts farming decisions. Based on general seasonal patterns:\n\n• Current temperatures are ideal for most crops\n• Rainfall should be adequate but monitor soil moisture\n• Watch for extreme weather alerts in your region\n\nFor precise weather information, I need your location. You can say 'What's the weather in Mumbai?' or enable location services for personalized forecasts.";
    }
    // Pest or disease issues
    else if (lowerMessage.includes('pest') || lowerMessage.includes('disease') || lowerMessage.includes('insect') || lowerMessage.includes('bug')) {
      response = "Pest and disease management is crucial for healthy crops. Common approaches include:\n\n• Regular monitoring and early detection\n• Using natural predators and organic treatments first\n• Chemical solutions only when necessary and following safety guidelines\n• Crop rotation to prevent recurring issues\n\nCan you describe the specific problem? For example, 'My plants have holes in the leaves' or 'I see white powder on my crops'.";
    }
    // Soil questions
    else if (lowerMessage.includes('soil') || lowerMessage.includes('fertilizer') || lowerMessage.includes('compost') || lowerMessage.includes('nutrient')) {
      response = "Healthy soil is the foundation of successful farming. Key considerations:\n\n• Regular soil testing every season\n• Maintaining proper pH balance (6.0-7.0 for most crops)\n• Adding organic matter through compost\n• Appropriate nutrient supplementation based on crop needs\n\nHave you tested your soil recently? I can help interpret the results or suggest improvements based on what you're growing.";
    }
    // Irrigation questions
    else if (lowerMessage.includes('water') || lowerMessage.includes('irrigation') || lowerMessage.includes('rainfall') || lowerMessage.includes('drought')) {
      response = "Efficient water management can significantly improve yields while conserving resources. Recommendations include:\n\n• Watering early morning to reduce evaporation\n• Using drip irrigation for precise water delivery\n• Monitoring soil moisture to avoid over/under watering\n• Implementing rainwater harvesting systems\n\nHow are you currently managing irrigation? I can suggest improvements based on your setup.";
    }
    // Default response
    else {
      response = "I'm here to help with all your farming questions! You can ask me about:\n\n• Crop selection and rotation plans\n• Soil health and fertilization strategies\n• Pest and disease identification and management\n• Irrigation techniques and water conservation\n• Weather impacts and seasonal planning\n• Harvesting and post-harvest practices\n\nWhat would you like to know more about? You can also click the microphone icon to ask your question by voice.";
    }
    
    addMessage(response, 'bot');
    
    // Add suggestion chips after response
    addSuggestionChips();
  }
  
  // Add suggestion chips
  function addSuggestionChips() {
    // Remove any existing suggestions
    const existingSuggestions = document.querySelectorAll('.agri-suggestions-container');
    existingSuggestions.forEach(el => el.remove());
    
    const suggestionsContainer = document.createElement('div');
    suggestionsContainer.classList.add('agri-suggestions-container');
    
    const suggestions = [
      'Crop advice',
      'Weather forecast',
      'Soil health',
      'Pest control'
    ];
    
    suggestions.forEach(suggestion => {
      const chip = document.createElement('button');
      chip.classList.add('agri-suggestion-chip');
      chip.textContent = suggestion;
      chip.addEventListener('click', () => {
        chatInput.value = suggestion;
        sendMessage();
      });
      suggestionsContainer.appendChild(chip);
    });
    
    const lastMessage = chatMessages.lastElementChild;
    if (lastMessage) {
      lastMessage.appendChild(suggestionsContainer);
    }
    
    scrollToBottom();
  }
  
  // Initialize with a friendly message if the chat is empty except for the initial welcome
  setTimeout(() => {
    if (document.querySelectorAll('.agri-chatbot-message').length <= 1) {
      addSuggestionChips();
      
      // Add voice command hints
      const voiceHint = document.createElement('div');
      voiceHint.classList.add('agri-voice-hint');
      voiceHint.textContent = "💡 Tip: Click the microphone icon to ask questions by voice! Try saying 'How is my farm?' or 'Crop advice'.";
      
      const firstMessage = document.querySelector('.agri-chatbot-message');
      if (firstMessage) {
        firstMessage.appendChild(voiceHint);
      }
    }
  }, 1000);
});