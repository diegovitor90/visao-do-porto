# Documentação do Visão do Porto

Guia completo para instalar, rodar, ligar os backends, testar a visão computacional e trabalhar em equipe.
Comece pelo 1 e siga a ordem na primeira vez.

| # | Guia | Para quê |
|---|---|---|
| 1 | [Instalação](01-INSTALACAO.md) | O que instalar no computador e como baixar o projeto |
| 2 | [Front-end](02-FRONTEND.md) | Rodar a interface, contas de teste, perfis e telas |
| 3 | [Backends](03-BACKENDS.md) | Subir EPI Vision, Spring Boot e o pipeline de visão (FastAPI) e ligar no front |
| 4 | [Visão computacional](04-VISAO-COMPUTACIONAL.md) | Análise de foto e detecção de EPI pela webcam |
| 5 | [Problemas comuns](05-PROBLEMAS.md) | Erros conhecidos e como resolver |
| 6 | [Equipe e Git](06-EQUIPE-E-GIT.md) | Repositório, fluxo de trabalho e regras |
| - | [Integração](INTEGRACAO.md) | O que cada tela usa de cada backend (referência técnica) |
| - | [Pipeline de visão](ACOMPANHAMENTO_VC.md) | Tarefas T01 a T18, [zonas](ZONAS.md), [contrato IA–backend](contrato-ia-backend.md), [testes](ROTEIRO_TESTES_VC.md) |

## Resumo em 30 segundos

```text
Navegador ──► Front Next.js (localhost:3000) ──► Backends (só pelo servidor do Next)
                                                 ├─ EPI Vision (8000 a 8010): EPI, incidentes, login...
                                                 ├─ Spring Boot (8080): trabalhadores e capacitações
                                                 └─ FastAPI (8100): pipeline de visão
```

- O **front roda sozinho** com dados de teste. Cada backend que você liga passa a fornecer os dados reais daquela parte.
- O rodapé do menu lateral mostra **"Dados de teste"** ou **"N backends ligados"**.
- A tela **Configurações → Serviços** mostra quais backends estão respondendo.
