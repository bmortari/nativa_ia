from fastapi import APIRouter
import requests
import os
import logging
from pydantic import BaseModel # <-- IMPORTAR
from typing import Optional, List, Dict, Any # <-- IMPORTAR

# --- Definição do Modelo de Dados ---
class Message(BaseModel):
    message: str
    normativo_id: Optional[str] = None
    session_id: Optional[str] = None
    history: Optional[List[Dict[str, Any]]] = None

# --- Configuração ---
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


# URL do webhook do N8N. Corrigido para usar o valor exato fornecido.
N8N_PROCESS_WEBHOOK = "http://localhost:5678/webhook-test/27cf8730-8017-4950-985f-d5f20362aa7c"

# Cria o roteador da API
router = APIRouter()


# --- Lógica de Serviço (Helper Function) ---
def call_n8n_webhook(text: str, action: str):
    """
    Função auxiliar que chama o webhook do N8N para processar o texto.
    Esta função fica no mesmo arquivo das rotas para simplificar.

    Args:
        text: O texto a ser processado, vindo do frontend.
        action: A ação a ser realizada ('simples' ou 'revisado').

    Returns:
        O texto processado que veio do N8N ou uma mensagem de erro.
    """
    # Payload (dados) que será enviado no corpo da requisição para o N8N
    payload = {
        "text": text,
        "action": action
    }
    
    headers = {
        "Content-Type": "application/json"
    }

    try:
        logger.info(f"Enviando requisição para o N8N em {N8N_PROCESS_WEBHOOK} com a ação: {action}")
        
        # Faz a requisição POST para a URL do N8N
        response = requests.post(N8N_PROCESS_WEBHOOK, json=payload, headers=headers)
        
        # Lança uma exceção se a resposta indicar um erro (status 4xx ou 5xx)
        response.raise_for_status()
        
        response_data = response.json()
        logger.info(f"Resposta recebida do N8N: {response_data}")

        # Extrai o texto da resposta do N8N.
        # Ajuste a chave 'reply' se o seu fluxo N8N retornar um nome de campo diferente.
        processed_text = response_data.get("reply", "Erro: A resposta da API de IA não continha o campo 'reply'.")
        
        return processed_text

    except requests.exceptions.RequestException as e:
        logger.error(f"Erro ao chamar o webhook do N8N: {e}")
        # Retorna uma mensagem de erro clara para o frontend
        return f"Erro de comunicação com o serviço de IA. Por favor, tente novamente mais tarde. Detalhes: {e}"
    except Exception as e:
        logger.error(f"Ocorreu um erro inesperado: {e}")
        return f"Ocorreu um erro inesperado no servidor. Detalhes: {e}"


# --- Endpoints da API ---

@router.post("/simples")
async def process_simples(msg: Message):
    """
    Endpoint para simplificar o texto. Recebe o texto, chama a função
    que se comunica com o N8N e retorna o resultado.
    """
    # Chama a função auxiliar com a ação "simples"
    result = call_n8n_webhook(msg.message, "simples")
    
    # Monta e retorna a resposta para o frontend
    response = {"reply": result}
    return response


@router.post("/revisado")
async def process_revisado(msg: Message):
    """
    Endpoint para revisar o texto (minuta). Recebe o texto, chama a função
    que se comunica com o N8N e retorna o resultado.
    """
    # Chama a função auxiliar com a ação "revisado"
    result = call_n8n_webhook(msg.message, "revisado")

    # Monta e retorna a resposta para o frontend
    response = {"reply": result}
    return response