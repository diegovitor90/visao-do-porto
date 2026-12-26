# Testar a webcam com detecção de EPI no seu computador (Windows)

A tela **Ao vivo → Usar webcam** mostra a sua câmera, confere capacete e colete e abre os incidentes na tela **EPI**.
Tudo roda no seu computador. Os quadros são analisados na memória e não são gravados.

## O que instalar antes
- Git
- Java 21 ou mais novo
- Node.js 20 ou mais novo
- Python 3.11 ou 3.12
- O modelo **`best.pt`** (não fica no Git; peça à Sophia). Só use o arquivo recebido dela. SHA-256 do arquivo testado:
  `314c4b6ddc69d61386cd76a6137fb494278e59a2c2fcb9a707c6bcd299a860ed`

Para conferir o arquivo: `Get-FileHash C:\caminho\best.pt`

## Preparar (uma vez só)
No PowerShell:

```powershell
git clone -b feature/front-webcam-ao-vivo https://github.com/diegovitor90/visao-do-porto.git
cd visao-do-porto

# Serviços de visão (baixa o PyTorch: pode demorar)
python -m venv backend\epi-vision\.venv
backend\epi-vision\.venv\Scripts\python.exe -m pip install -r backend\epi-vision\requirements-demo.txt

# Front
cd frontend
npm ci
copy .env.example .env.local
```

Abra `frontend\.env.local` e preencha estas quatro linhas (elas já existem, vazias):

```
SPRING_API_URL=http://127.0.0.1:8080/api
EPI_RULES_URL=http://127.0.0.1:8003/api/v1
EPI_INCIDENT_URL=http://127.0.0.1:8004/api/v1
EPI_CAMERA_URL=http://127.0.0.1:8007/api/v1
```

## Rodar (3 terminais, todos abertos na pasta `visao-do-porto`)

**1. Serviços de visão.** Troque o caminho do modelo e espere aparecer "Tudo pronto":

```powershell
backend\epi-vision\.venv\Scripts\python.exe backend\epi-vision\epi_integration\scripts\start_demo.py --model C:\caminho\best.pt
```

**2. Spring** (cadastro de trabalhadores):

```powershell
cd backend\backend-springboot
.\mvnw.cmd spring-boot:run
```

**3. Front:**

```powershell
cd frontend
npm run dev
```

## Testar
1. Abra **http://localhost:3000**. Não use o endereço "Network" (192.168...): o login e a câmera só funcionam em `localhost`.
2. Entre com uma das contas de demonstração que aparecem na tela de login. O código de 6 dígitos também está na tela.
3. Vá em **Ao vivo → Usar webcam → Ligar webcam** e permita a câmera.
4. Fique a uns 2 metros, com a cabeça e o tronco na imagem, por mais de 3 segundos.
   - Sem capacete e colete: caixa vermelha, "Fora da regra" e dois incidentes.
   - Com os dois: "Detectado".
5. Clique em **Abrir em EPI** para ver os incidentes.

## Limites desta versão
- A pessoa aparece como "Funcionário de demonstração". **Não é reconhecimento facial.**
- A regra usada é a de exemplo (Pátio de carga). **Os 6 setores reais ainda não têm regras de EPI**: neles, a falta de capacete não gera alerta.
- Cadastros do Spring e incidentes somem quando os serviços são desligados.
- Filme somente pessoas que autorizaram.

## Problemas comuns
| Mensagem | O que fazer |
|---|---|
| "Origem inválida" no login | Abra por `http://localhost:3000` |
| "A câmera está em uso por outro programa" | Feche Teams, Zoom ou outra aba com a câmera |
| "A câmera não está ligada ao sistema" | Preencha `EPI_CAMERA_URL` no `.env.local` e reinicie o front |
| "Sem resposta de: ..." | Um serviço caiu: reinicie o `start_demo.py` |
