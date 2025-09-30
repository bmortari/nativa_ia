from fastapi import FastAPI, Request
from fastapi.staticfiles import StaticFiles
from fastapi.responses import HTMLResponse
from pathlib import Path
from fastapi.templating import Jinja2Templates
from fastapi.middleware.cors import CORSMiddleware

# Importa os routers dos módulos
from app.modules.chatnormas.routes import router as chatnormas_router
from app.modules.palanqueia.routes import router as palanqueia_router
#from app.modules.iata import routes as iata_routes
from app.modules.simples.routes import router as simples_router

# Cria a aplicação principal
app = FastAPI(
    title="Programa de Mestrado em Modelagem computacional e transformação digital",
    description="Projeto construído em programa de Mestrado de Modelagem Computacional"
)

# Middleware CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Monta o diretório de arquivos estáticos (CSS, JS, Imagens)
app.mount("/static", StaticFiles(directory="app/frontend"), name="static")

BASE_DIR = Path(__file__).resolve().parent
templates = Jinja2Templates(directory=str(BASE_DIR / "templates"))

# --- Inclusão das Rotas das APIs ---
app.include_router(chatnormas_router, prefix="/chatnormas", tags=["Chat Normas"])
app.include_router(palanqueia_router, prefix="/palanqueia", tags=["PalanqueIA"])
#app.include_router(iata_routes.router, prefix="/iata", tags=["IATA"])
app.include_router(simples_router, prefix="/simples", tags=["Simples"])

# --- Rotas para servir as Páginas HTML ---

@app.get("/", response_class=HTMLResponse, tags=["Frontend Pages"])
async def read_home(request: Request):
    """Serve a página inicial."""
    return templates.TemplateResponse("home.html", {"request": request, "active_page": "home"})

@app.get("/inicio", response_class=HTMLResponse, tags=["Frontend Pages"])
async def read_inicio(request: Request):
    """Serve a página inicial."""
    return templates.TemplateResponse("inicio.html", {"request": request, "active_page": "inicio"})

#@app.get("/iata", response_class=HTMLResponse, tags=["Frontend Pages"])
#async def read_iata(request: Request):
#    """Serve a página inicial."""
#    return templates.TemplateResponse("iata.html", {"request": request, "active_page": "iata"})

@app.get("/auditoria", response_class=HTMLResponse, tags=["Frontend Pages"])
async def read_auditoria(request: Request):
    """Serve a página inicial."""
    return templates.TemplateResponse("auditoria.html", {"request": request, "active_page": "auditoria"})

@app.get("/licitacao", response_class=HTMLResponse, tags=["Frontend Pages"])
async def read_licitacao(request: Request):
    """Serve a página inicial."""
    return templates.TemplateResponse("licitacao.html", {"request": request, "active_page": "licitacao"})

@app.get("/chatnormas", response_class=HTMLResponse, tags=["Frontend Pages"])
async def read_chatnormas(request: Request):
    """Serve a página do Chat Normativo."""
    return templates.TemplateResponse("chatnormas.html", {"request": request, "active_page": "chatnormas"})

@app.get("/simples", response_class=HTMLResponse, tags=["Frontend Pages"])
async def read_simples(request: Request):
    """Serve a página de Linguagem Simples."""
    return templates.TemplateResponse("simples.html", {"request": request, "active_page": "simples"})

@app.get("/check", response_class=HTMLResponse, tags=["Frontend Pages"])
async def read_check(request: Request):
    """Serve a página de Checagem de Fatos."""
    return templates.TemplateResponse("check.html", {"request": request, "active_page": "check"})

@app.get("/palanqueia", response_class=HTMLResponse, tags=["Frontend Pages"])
async def read_palanqueia(request: Request):
    """Serve a página inicial."""
    return templates.TemplateResponse("palanqueia.html", {"request": request, "active_page": "palanqueia"})

