// --- START OF FILE chatnormas.js (VERSÃO COM BOTÃO DE RESET) ---

function initChatNormas() {
  // Configuração inicial
  let chatHistory = [];
  let sessionId = localStorage.getItem('chatSessionId');
  if (!sessionId) {
      sessionId = "session_" + Math.random().toString(36).substring(2, 15);
      localStorage.setItem('chatSessionId', sessionId);
  }

  const API_URL = '/chatnormas/legislacao';

  // Mapeamento dos elementos do DOM
  const chatElements = {
    container: document.getElementById('chat-container'),
    input: document.getElementById('message-input'),
    sendButton: document.getElementById('send-button'),
    typingIndicator: document.getElementById('typing-indicator'),
    // --- ALTERAÇÃO 1: Adicionar o novo botão ao mapeamento ---
    newChatButton: document.getElementById('new-chat-button')
  };

  console.log("=== INÍCIO CHATNORMAS.JS ===");
  console.log("Session ID:", sessionId);

  // Verificação CRÍTICA: Confirma se todos os elementos essenciais existem no HTML
  let allElementsFound = true;
  for (const key in chatElements) {
      if (!chatElements[key]) {
          console.error(`ERRO CRÍTICO: O elemento do chat com o ID '${key}' não foi encontrado no HTML. Verifique o ficheiro chatnormas.html.`);
          allElementsFound = false;
      }
  }

  // Se algum elemento faltar, a função para e impede a ocorrência de mais erros.
  if (!allElementsFound) {
      return; 
  }
  
  console.log("Todos os elementos do DOM foram encontrados com sucesso.");

  // Adicionar eventos
  chatElements.sendButton.addEventListener('click', sendMessage);
  chatElements.input.addEventListener('keypress', (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault(); 
      sendMessage();
    }
  });
  // --- ALTERAÇÃO 2: Adicionar o listener para o novo botão ---
  chatElements.newChatButton.addEventListener('click', resetChat);
  console.log("Listeners de eventos adicionados com sucesso.");

  // Função para a mensagem de boas-vindas
  function displayWelcomeMessage() {
      const welcomeText = "Seja bem vindo(a) ao chat de normativos! Por enquanto, está disponivel o catálogo de normativos do Conselho Nacional de Justiça (mais de 5000 documentos). Pergunte sobre qualquer coisa!";
      addBotMessage(welcomeText);
  }

  // Iniciar o chat
  loadChatHistory();
  renderChatHistory(); 

  if (chatHistory.length === 0) {
      console.log("Histórico vazio, a adicionar mensagem inicial.");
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
    localStorage.setItem(`chatHistory_${sessionId}`, JSON.stringify(chatHistory));
  }

  function loadChatHistory() {
    const savedHistory = localStorage.getItem(`chatHistory_${sessionId}`);
    chatHistory = savedHistory ? JSON.parse(savedHistory) : [];
  }

  // --- ALTERAÇÃO 3: Criar a função que reinicia o chat ---
  function resetChat() {
    console.log("A reiniciar o chat.");
    chatHistory = []; // Limpa o histórico em memória
    localStorage.removeItem(`chatHistory_${sessionId}`); // Remove o histórico antigo do storage
    
    // Gera um NOVO sessionId. Isto efetivamente "reinicia" a sessão no N8N.
    sessionId = "session_" + Math.random().toString(36).substring(2, 15);
    localStorage.setItem('chatSessionId', sessionId); // Guarda o novo ID
    console.log("Nova Session ID:", sessionId);

    renderChatHistory(); // Limpa o ecrã
    displayWelcomeMessage(); // Mostra a mensagem de boas-vindas novamente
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
      console.error("ERRO em sendToAPI:", error);
      hideTypingIndicator();
      addBotMessage(`Desculpe, ocorreu um erro de comunicação com a IA. (${error.message})`);
    }
  }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initChatNormas);
} else {
    initChatNormas();
}