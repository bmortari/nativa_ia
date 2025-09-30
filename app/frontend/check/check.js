--- START OF FILE static/check/check.js ---
// WebSocket para comunicação em tempo real
let ws = null;

function connectWebSocket() {
    // Adapte o endereço do WebSocket se necessário
    ws = new WebSocket('ws://localhost:8000/ws');
    
    ws.onopen = function(event) {
        console.log('WebSocket conectado para checagem de fatos.');
        showStatus('Conectado ao servidor de checagem', 'info');
    };
    
    ws.onmessage = function(event) {
        const data = JSON.parse(event.data);
        handleStatusUpdate(data);
    };
    
    ws.onerror = function(error) {
        console.error('Erro WebSocket:', error);
        showStatus('Erro de conexão com o módulo de checagem', 'error');
    };
    
    ws.onclose = function(event) {
        console.log('WebSocket desconectado.');
        showStatus('Desconectado do servidor de checagem', 'warning');
        // Opcional: tentar reconectar
        // setTimeout(connectWebSocket, 3000);
    };
}

// Conectar ao carregar o script
connectWebSocket();

// Sistema de abas
function openTab(evt, tabName) {
    const tabContents = document.getElementsByClassName('tab-content-check');
    for (let i = 0; i < tabContents.length; i++) {
        tabContents[i].classList.remove('active');
    }
    
    const tabs = document.getElementsByClassName('tab-check');
    for (let i = 0; i < tabs.length; i++) {
        tabs[i].classList.remove('active');
    }
    
    document.getElementById(tabName).classList.add('active');
    evt.currentTarget.classList.add('active');
}

// Formulário de submissão
document.getElementById('factCheckForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const formData = {
        texto: document.getElementById('texto').value,
        tipo_midia: document.getElementById('tipo_midia').value,
        url_fonte: document.getElementById('url_fonte').value,
        contexto_adicional: document.getElementById('contexto').value
    };
    
    const submitBtn = document.getElementById('submitBtn');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Processando...';
    
    document.getElementById('progressBar').style.display = 'block';
    clearResults();
    
    try {
        // Adapte a URL da API se necessário
        const response = await fetch('/api/check-fact', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(formData)
        });
        
        const result = await response.json();
        
        if (response.ok) {
            showStatus('Verificação iniciada com sucesso!', 'success');
        } else {
            showStatus('Erro ao iniciar verificação: ' + result.detail, 'error');
        }
    } catch (error) {
        showStatus('Erro de conexão com a API: ' + error.message, 'error');
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Iniciar Verificação';
    }
});

// Manipular atualizações de status via WebSocket
function handleStatusUpdate(data) {
    const progressFill = document.getElementById('progressFill');
    if (progressFill) {
        progressFill.style.width = data.progresso + '%';
        progressFill.textContent = data.progresso + '%';
    }
    
    showStatus(data.mensagem, getStatusType(data.etapa));
    
    switch(data.etapa) {
        case 'extracao_multimodal':
            updateModulo1(data);
            break;
        case 'deteccao_alegacoes':
            updateModulo2(data);
            openTab({currentTarget: document.querySelectorAll('.tab-check')[1]}, 'modulo2');
            break;
        case 'recuperacao_evidencias':
            updateModulo3(data);
            openTab({currentTarget: document.querySelectorAll('.tab-check')[2]}, 'modulo3');
            break;
        case 'analise_veredito':
        case 'conclusao':
            updateModulo4(data);
            openTab({currentTarget: document.querySelectorAll('.tab-check')[3]}, 'modulo4');
            if (data.progresso === 100) {
                setTimeout(() => {
                    const progressBar = document.getElementById('progressBar');
                    if(progressBar) progressBar.style.display = 'none';
                }, 2000);
            }
            break;
    }
}

// Funções de atualização dos módulos (HTML interno)
function updateModulo1(data) {
    const content = document.getElementById('modulo1-content');
    if (content && data.dados) {
        content.innerHTML = `
            <div class="status-message status-info">
                <strong>Tipo de Mídia:</strong> ${data.dados.tipo_midia || 'Texto'}
            </div>
            ${data.dados.texto_extraido ? `
                <div class="evidence-item">
                    <h4>Conteúdo Extraído:</h4>
                    <p>${data.dados.texto_extraido}</p>
                </div>
            ` : ''}
        `;
    }
}

function updateModulo2(data) {
    const content = document.getElementById('modulo2-content');
    if (content && data.dados && data.dados.alegacoes) {
        let html = '<ul class="evidence-list">';
        data.dados.alegacoes.forEach((alegacao, index) => {
            html += `
                <li class="evidence-item">
                    <h4>Alegação ${index + 1}</h4>
                    <p><strong>Texto:</strong> ${alegacao.texto}</p>
                    <p><strong>Tipo:</strong> <span class="badge badge-parcial">${alegacao.tipo}</span></p>
                    <p><strong>Confiança:</strong> ${(alegacao.confianca * 100).toFixed(1)}%</p>
                    <p><strong>Entidades:</strong> ${alegacao.entidades.join(', ')}</p>
                    <p><strong>Consultas sugeridas:</strong></p>
                    <ul>
                        ${alegacao.consultas_sugeridas.map(q => `<li>${q}</li>`).join('')}
                    </ul>
                </li>
            `;
        });
        html += '</ul>';
        content.innerHTML = html;
    }
}

function updateModulo3(data) {
    const content = document.getElementById('modulo3-content');
    if (content && data.dados && data.dados.total_evidencias) {
        content.innerHTML = `
            <div class="status-message status-success">
                <strong>Total de Evidências Coletadas:</strong> ${data.dados.total_evidencias}
            </div>
            <p>As evidências foram coletadas de fontes confiáveis e estão sendo analisadas...</p>
        `;
    }
}

function updateModulo4(data) {
    const content = document.getElementById('modulo4-content');
    if (content && data.dados && data.dados.resultado) {
        const resultado = data.dados.resultado;
        const badgeClass = getBadgeClass(resultado.veredito);
        
        content.innerHTML = `
            <div class="status-message status-success"><h3>Veredito Final</h3></div>
            <div style="text-align: center; margin: 20px 0;">
                <span class="badge ${badgeClass}" style="font-size: 24px; padding: 15px 30px;">${resultado.veredito}</span>
            </div>
            <div class="evidence-item"><h4>Alegação Verificada:</h4><p>${resultado.alegacao}</p></div>
            <div class="evidence-item"><h4>Explicação:</h4><p>${resultado.explicacao}</p><p><strong>Confiança:</strong> ${(resultado.confianca * 100).toFixed(1)}%</p></div>
            <h4 style="margin-top: 20px;">Métricas de Desempenho:</h4>
            <div class="metrics-grid">
                ${Object.entries(resultado.metricas).map(([key, value]) => `
                    <div class="metric-card"><div class="metric-value">${(value * 100).toFixed(1)}%</div><div class="metric-label">${key.charAt(0).toUpperCase() + key.slice(1).replace('_', ' ')}</div></div>
                `).join('')}
            </div>
            ${resultado.evidencias_principais && resultado.evidencias_principais.length > 0 ? `
                <h4 style="margin-top: 20px;">Principais Evidências:</h4>
                <ul class="evidence-list">
                    ${resultado.evidencias_principais.map(ev => `
                        <li class="evidence-item">
                            <h4>${ev.fonte}</h4><p>${ev.conteudo}</p>
                            <div class="source"><a href="${ev.url}" target="_blank">Ver fonte</a> | Relevância: ${(ev.relevancia * 100).toFixed(0)}%</div>
                        </li>
                    `).join('')}
                </ul>
            ` : ''}
        `;
    }
}

// Funções auxiliares
function showStatus(message, type) {
    const statusDiv = document.getElementById('statusMessages');
    if (!statusDiv) return;
    const statusClass = `status-${type}`;
    const statusHtml = `<div class="status-message ${statusClass}">${message}</div>`;
    statusDiv.insertAdjacentHTML('afterbegin', statusHtml);
    
    const messages = statusDiv.getElementsByClassName('status-message');
    if (messages.length > 5) {
        messages[messages.length - 1].remove();
    }
}

function getStatusType(etapa) {
    if (etapa === 'erro') return 'error';
    if (etapa === 'conclusao') return 'success';
    return 'info';
}

function getBadgeClass(veredito) {
    const v = veredito.toUpperCase();
    if (v.includes('VERDADEIRO') && !v.includes('PARCIALMENTE')) return 'badge-verdadeiro';
    if (v.includes('FALSO')) return 'badge-falso';
    if (v.includes('PARCIALMENTE')) return 'badge-parcial';
    return 'badge-inconclusivo';
}

function clearResults() {
    const ids = ['modulo1-content', 'modulo2-content', 'modulo3-content', 'modulo4-content'];
    ids.forEach(id => {
        const el = document.getElementById(id);
        if(el) el.innerHTML = `<p style="color: #999; text-align: center; padding: 40px;">Processando...</p>`;
    });
    const statusDiv = document.getElementById('statusMessages');
    if(statusDiv) statusDiv.innerHTML = '';
}