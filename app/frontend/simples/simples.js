document.addEventListener('DOMContentLoaded', () => {
  // --- Seleção dos Elementos do DOM ---
  const inputText = document.getElementById('input-text');
  const outputText = document.getElementById('output-text');
  const explainButton = document.getElementById('humanize-btn');
  const draftButton = document.getElementById('minuta-btn');
  const inputCount = document.getElementById('input-count');
  const outputCount = document.getElementById('output-count');

  // --- INÍCIO DA ALTERAÇÃO: URLs dos webhooks do n8n ---
  const EXPLAIN_ENDPOINT = 'http://localhost:5670/webhook/27cf8730-8017-4950-985f-d5f20362aa7c';
  const DRAFT_ENDPOINT = 'http://localhost:5670/webhook/048df1aa-3b74-4ff0-8075-3436dcf2a30a';
  // --- FIM DA ALTERAÇÃO ---

  /**
   * Função para chamar uma API de webhook externa.
   * @param {string} endpointUrl - A URL completa do webhook a ser chamado.
   * @param {string} text - O texto a ser enviado no corpo da requisição.
   * @param {string} action - A ação a ser realizada ('simples' ou 'revisado'), enviada no corpo.
   */
  async function callWebhook(endpointUrl, text, action) {
      // Verifica se o texto de entrada não está vazio
      if (!text.trim()) {
          outputText.textContent = "Por favor, insira um texto para processar.";
          return;
      }

      // Mostra um estado de carregamento para o usuário
      outputText.innerHTML = 'Processando... <i class="uil uil-spinner-alt uil-spin"></i>';

      try {
          // --- ALTERAÇÃO: O corpo (body) agora corresponde ao que o n8n espera ---
          const payload = {
              text: text,
              action: action
          };

          // Faz a requisição POST diretamente para a URL do webhook
          const response = await fetch(endpointUrl, {
              method: 'POST',
              headers: {
                  'Content-Type': 'application/json'
              },
              body: JSON.stringify(payload)
          });

          // Verifica se a requisição foi bem-sucedida
          if (!response.ok) {
              throw new Error(`Erro na comunicação com o webhook: ${response.statusText}`);
          }

          // Converte a resposta para JSON
          const result = await response.json();
          
          // --- ALTERAÇÃO: Ajustado para extrair o campo 'reply' da resposta do n8n ---
          // Se o seu n8n retornar o texto diretamente, você pode usar: outputText.textContent = result;
          outputText.textContent = result.reply || "Não foi possível obter uma resposta válida do serviço.";
          
      } catch (error) {
          console.error("Falha ao chamar o webhook:", error);
          outputText.textContent = "Ocorreu um erro ao processar sua solicitação. Por favor, tente novamente.";
      } finally {
          // Atualiza a contagem de palavras do campo de saída após a conclusão
          updateWordCount(outputText, outputCount);
      }
  }

  /**
   * Função para contar as palavras de um elemento e atualizar a contagem.
   * @param {HTMLElement} element - O elemento de texto (textarea ou div).
   * @param {HTMLElement} counterElement - O elemento span que exibe a contagem.
   */
  function updateWordCount(element, counterElement) {
      const text = element.value || element.textContent;
      const wordCount = text.trim().split(/\s+/).filter(word => word.length > 0).length;
      counterElement.textContent = `${wordCount} palavras`;
  }

  // --- Adição dos Event Listeners (com as novas chamadas) ---

  // Adiciona o listener para o botão "Explicar"
  explainButton.addEventListener('click', () => {
      const textToProcess = inputText.value;
      // Chama o webhook de "Explicar" com a ação "simples"
      callWebhook(EXPLAIN_ENDPOINT, textToProcess, 'simples');
  });

  // Adiciona o listener para o botão "Minuta Simples"
  draftButton.addEventListener('click', () => {
      const textToProcess = inputText.value;
      // Chama o webhook de "Minuta" com a ação "revisado"
      callWebhook(DRAFT_ENDPOINT, textToProcess, 'revisado');
  });

  // Adiciona o listener para atualizar a contagem de palavras enquanto o usuário digita
  inputText.addEventListener('input', () => {
      updateWordCount(inputText, inputCount);
  });
});