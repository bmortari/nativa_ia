// --- START OF FILE palanqueia.js (VERSÃO CORRIGIDA E ROBUSTA) ---

// --- ALTERAÇÃO 1: Renomear a função para ser específica do PalanqueIA ---
function initPalanqueIA() {
  // Configuração inicial
  let chatHistory = [];
  // --- ALTERAÇÃO 2: Usar chaves de localStorage específicas para o PalanqueIA ---
  let sessionId = localStorage.getItem('palanqueiaSessionId');
  if (!sessionId) {
      sessionId = "session_" + Math.random().toString(36).substring(2, 15);
      localStorage.setItem('palanqueiaSessionId', sessionId);
  }

  const API_URL = '/palanqueia/palanqueia';

  // Mapeamento dos elementos do DOM
  const chatElements = {
    container: document.getElementById('chat-container'),
    input: document.getElementById('message-input'),
    sendButton: document.getElementById('send-button'),
    typingIndicator: document.getElementById('typing-indicator'),
    newChatButton: document.getElementById('new-chat-button')
  };

  console.log("=== INÍCIO PALANQUEIA.JS ===");
  console.log("Session ID (PalanqueIA):", sessionId);

  // Verificação CRÍTICA
  let allElementsFound = true;
  for (const key in chatElements) {
      if (!chatElements[key]) {
          // --- ALTERAÇÃO 3: Corrigir a mensagem de erro ---
          console.error(`ERRO CRÍTICO: O elemento do chat com o ID '${key}' não foi encontrado no HTML. Verifique o ficheiro palanqueia.html.`);
          allElementsFound = false;
      }
  }

  if (!allElementsFound) return;
  
  console.log("Todos os elementos do DOM do PalanqueIA foram encontrados com sucesso.");

  // Adicionar eventos
  chatElements.sendButton.addEventListener('click', sendMessage);
  chatElements.input.addEventListener('keypress', (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
  });
  chatElements.newChatButton.addEventListener('click', resetChat);
  console.log("Listeners de eventos do PalanqueIA adicionados com sucesso.");

  // Função para a mensagem de boas-vindas
  function displayWelcomeMessage() {
      const welcomeText = "Seja bem vindo(a) ao chat de planos de governo! Por enquanto, está disponivel o catálogo de planos de governo de candidatos de 2014. Pergunte sobre qualquer coisa!";
      addBotMessage(welcomeText);
  }

  // Iniciar o chat
  loadChatHistory();
  renderChatHistory(); 

  if (chatHistory.length === 0) {
      console.log("Histórico do PalanqueIA vazio, a adicionar mensagem inicial.");
      setTimeout(() => {
        displayWelcomeMessage();
      }, 600);
  }

  function sendMessage() {
    const message = chatElements.input.value.trim();
    if (!message) return;
    
    addUserMessage(message);
    chatElements.input.value = '';
    chatElements.input.focus();
    showTypingIndicator();
    sendToAPI(message);
  }

  function renderChatHistory() {
    chatElements.container.innerHTML = '';
    chatHistory.forEach(msg => {
        addMessageElement(msg.content, msg.role);
    });
    scrollToBottom();
  }

  function addMessageElement(content, role) {
    const messageElement = document.createElement('div');
    const className = role === 'user' ? 'user-message' : 'bot-message';
    messageElement.className = `message ${className}`;
    messageElement.textContent = content;
    messageElement.style.whiteSpace = 'pre-line';
    chatElements.container.appendChild(messageElement);
  }

  function addUserMessage(message) {
    chatHistory.push({ role: 'user', content: message });
    saveChatHistory();
    renderChatHistory();
  }

  function addBotMessage(message) {
    if (chatHistory.length > 0 && chatHistory[chatHistory.length - 1].content === message) return;
    
    chatHistory.push({ role: 'assistant', content: message });
    saveChatHistory();
    renderChatHistory();
  }

  function showTypingIndicator() {
    chatElements.typingIndicator.style.display = 'flex';
    scrollToBottom();
  }

  function hideTypingIndicator() {
    chatElements.typingIndicator.style.display = 'none';
  }

  function scrollToBottom() {
    setTimeout(() => {
      chatElements.container.scrollTop = chatElements.container.scrollHeight;
    }, 50);
  }

  function saveChatHistory() {
    // --- ALTERAÇÃO 2 (continuação) ---
    localStorage.setItem(`palanqueiaHistory_${sessionId}`, JSON.stringify(chatHistory));
  }

  function loadChatHistory() {
    // --- ALTERAÇÃO 2 (continuação) ---
    const savedHistory = localStorage.getItem(`palanqueiaHistory_${sessionId}`);
    chatHistory = savedHistory ? JSON.parse(savedHistory) : [];
  }

  function resetChat() {
    console.log("A reiniciar o chat PalanqueIA.");
    chatHistory = [];
    // --- ALTERAÇÃO 2 (continuação) ---
    localStorage.removeItem(`palanqueiaHistory_${sessionId}`);
    
    sessionId = "session_" + Math.random().toString(36).substring(2, 15);
    localStorage.setItem('palanqueiaSessionId', sessionId);
    console.log("Nova Session ID (PalanqueIA):", sessionId);

    renderChatHistory();
    displayWelcomeMessage();
  }

  async function sendToAPI(userInput) {
    const requestData = { message: userInput, sessionId: sessionId };
    
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestData)
      });
      
      hideTypingIndicator();

      if (!response.ok) {
          const errorText = await response.text();
          throw new Error(`Erro na API: ${response.status} - ${errorText}`);
      }

      const data = await response.json();
      const botReply = data.output || "Não recebi uma resposta de texto válida do servidor.";
      addBotMessage(botReply);

    } catch (error) {
      console.error("ERRO em sendToAPI (PalanqueIA):", error);
      hideTypingIndicator();
      addBotMessage(`Desculpe, ocorreu um erro de comunicação com a IA. (${error.message})`);
    }
  }
}

// --- ALTERAÇÃO 1 (continuação): Chamar a função correta ---
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPalanqueIA);
} else {
    initPalanqueIA();
}