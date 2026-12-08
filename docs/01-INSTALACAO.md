# 1. Instalação

## Programas necessários

| Programa | Versão | Para quê | Como conferir |
|---|---|---|---|
| Git | qualquer recente | Baixar e enviar código | `git --version` |
| Node.js | 20.9 ou mais nova (recomendado 22) | Front-end | `node -v` |
| VS Code | qualquer | Editar e rodar | - |
| Python | 3.12 (EPI Vision e pipeline de visão) | Backends de visão | `py --list` |
| Java (JDK) | 21 | Spring Boot | `java -version` |

Só o **Git** e o **Node.js** são obrigatórios para ver o sistema. Python e Java só se você for ligar os backends.

Downloads oficiais: git-scm.com, nodejs.org (versão LTS), python.org, adoptium.net (Java 21).

> No Windows, ao instalar o Python, marque **"Add python.exe to PATH"**.

## Baixar o projeto

Você precisa ter aceitado o convite de colaborador do repositório (peça ao Diego).

```powershell
cd $HOME\Desktop
git clone https://github.com/diegovitor90/visao-do-porto.git
cd visao-do-porto
code .
```

Na primeira vez o Git abre uma janela para entrar no GitHub. Use a sua conta.

## Estrutura das pastas

```text
visao-do-porto/
├─ frontend/                  Interface (Next.js 15 + React 19 + Tailwind 4)
│  ├─ src/app/                Telas (cada pasta é uma rota)
│  ├─ src/components/         Componentes visuais
│  ├─ src/services/           Busca de dados (mock ou backend real)
│  ├─ src/data/               Dados de teste
│  ├─ src/lib/                Segurança, permissões, validação, estatística
│  └─ public/brand/           Logos da VLI
├─ backend/
│  ├─ epi-vision/             9 serviços FastAPI (EPI, identidade, regras, incidentes...)
│  ├─ backend-springboot/     Trabalhadores, capacitações, zonas e eventos da visão
│  └─ fastapi/                Pipeline de visão (YOLO, ByteTrack, zonas, eventos)
└─ docs/                      Esta documentação
```

## Próximo passo

[2. Front-end](02-FRONTEND.md)
