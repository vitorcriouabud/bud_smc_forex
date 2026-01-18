# 🛸 Bud SMC Forex - IA de Trading Inteligente

Sistema completo de análise **Smart Money Concepts (SMC)** para Forex que automatiza a detecção de padrões institucionais e envia alertas de oportunidades de trading em tempo real.

## 🎯 Funcionalidades Principais

### Análise SMC
- **Order Blocks (OB)**: Detecção automática de blocos de liquidez onde grandes ordens foram executadas
- **Fair Value Gaps (FVG)**: Identificação de áreas de desequilíbrio de preço no mercado
- **Break of Structure (BOS)**: Reconhecimento de rompimentos de estrutura de preço
- **Change of Character (CHoCH)**: Detecção de mudanças significativas no caráter do mercado

### Análise Multitimeframe
- Análise de confluência em M15, H1, H4, D1
- Cálculo automático de stop loss baseado em estrutura de mercado
- Sistema de confiança de sinais (1-100%)

### Integração com MetaTrader 5
- Coleta de dados em tempo real via MT5
- Monitoramento contínuo de múltiplos pares
- Suporte para análise histórica

### Bot Telegram
- Recebimento de comandos via Telegram
- Alertas automáticos de oportunidades
- Análise sob demanda de qualquer par

### Dashboard Web
- Visualização de gráficos com padrões SMC
- Histórico de sinais detectados
- Configuração de pares e alertas
- Performance dos sinais

### Backtesting
- Validação de estratégias com dados históricos
- Cálculo de métricas (win rate, profit factor, drawdown)
- Análise de performance

### LLM Integration
- Análise contextual de mercado com IA
- Geração de relatórios em linguagem natural
- Interpretação de padrões SMC

## 🚀 Instalação Rápida

### Pré-requisitos
- Node.js 18+ e pnpm
- Python 3.8+
- MetaTrader 5 instalado no seu PC
- Banco de dados MySQL/TiDB

### 1. Clonar o Repositório

```bash
git clone https://github.com/vitorcriouabud/bud_smc_forex.git
cd bud_smc_forex
```

### 2. Instalar Dependências Node.js

```bash
pnpm install
```

### 3. Instalar Dependências Python

```bash
pip install -r requirements.txt
```

### 4. Configurar Variáveis de Ambiente

Copie `.env.example` para `.env` e configure:

```bash
cp .env.example .env
```

Edite o arquivo `.env` com suas credenciais:
- `DATABASE_URL`: Conexão MySQL/TiDB
- `TELEGRAM_BOT_TOKEN`: Token do seu bot Telegram
- `MT5_ACCOUNT`: Sua conta MT5
- `MT5_PASSWORD`: Senha MT5
- `MT5_SERVER`: Servidor MT5

### 5. Configurar Banco de Dados

```bash
pnpm db:push
```

### 6. Iniciar o Servidor

```bash
pnpm dev
```

O servidor estará disponível em `http://localhost:3000`

## 🤖 Usando o Sistema

### Iniciar Coleta de Dados (MT5)

Em um terminal separado:

```bash
python scripts/mt5_connector.py
```

Isso iniciará o monitoramento contínuo dos pares configurados.

### Iniciar Bot Telegram

Em outro terminal:

```bash
python scripts/telegram_bot.py
```

Agora você pode interagir com o bot via Telegram.

### Acessar o Dashboard

Abra seu navegador em `http://localhost:3000` e faça login.

## 📊 Comandos Telegram

| Comando | Descrição |
|---------|-----------|
| `/start` | Iniciar bot |
| `/help` | Ver todos os comandos |
| `/status` | Status do sistema |
| `/signals` | Últimos sinais detectados |
| `/analyze EURUSD` | Analisar um par específico |
| `/pairs` | Pares sendo monitorados |
| `/backtest EURUSD H1` | Executar backtest |
| `/performance` | Performance dos sinais |
| `/alerts` | Configurar alertas |

## 🏗️ Arquitetura

```
bud_smc_forex/
├── client/                    # Frontend React
│   ├── src/pages/            # Páginas do dashboard
│   └── src/components/       # Componentes reutilizáveis
├── server/                    # Backend Express + tRPC
│   ├── routers.ts            # Endpoints da API
│   ├── db.ts                 # Helpers de banco de dados
│   └── smc-engine.ts         # Engine de análise SMC
├── scripts/                   # Scripts Python
│   ├── mt5_connector.py       # Conector MetaTrader 5
│   └── telegram_bot.py        # Bot Telegram
├── drizzle/                   # Schema do banco de dados
└── requirements.txt           # Dependências Python
```

## 📈 Fluxo de Dados

```
MetaTrader 5 (Dados em tempo real)
    ↓
mt5_connector.py (Coleta de velas)
    ↓
Servidor Node.js (Análise SMC)
    ↓
Banco de Dados (Armazenamento de sinais)
    ↓
Dashboard Web + Bot Telegram (Alertas)
```

## 🔧 Configuração Avançada

### Adicionar Novos Pares

Edite `scripts/mt5_connector.py` e modifique a lista de pares:

```python
pairs = ["EURUSD", "GBPUSD", "USDJPY", "AUDUSD"]  # Adicione aqui
```

### Ajustar Sensibilidade de Detecção

Em `server/smc-engine.ts`, modifique os thresholds:

```typescript
const volumeMultiplier = current.volume ? current.volume / avgVolume : 1;
// Aumente o valor para ser menos sensível
if (volumeMultiplier > 1.5) {  // Antes era 1.2
  // ...
}
```

### Configurar Confiança Mínima de Alertas

No dashboard, configure a confiança mínima para receber alertas.

## 📝 Exemplos de Uso

### Exemplo 1: Monitorar EURUSD

1. Abra o dashboard em `http://localhost:3000`
2. Vá para "Configurações" → "Pares Monitorados"
3. Adicione "EURUSD" com timeframes M15, H1, H4, D1
4. Inicie `mt5_connector.py`

### Exemplo 2: Receber Alertas via Telegram

1. Inicie o bot: `python scripts/telegram_bot.py`
2. Envie `/start` para o bot no Telegram
3. Configure alertas com `/alerts`
4. Quando um sinal for detectado, você receberá uma notificação

### Exemplo 3: Executar Backtest

1. No Telegram, envie `/backtest EURUSD H1`
2. O sistema analisará dados históricos
3. Você receberá um relatório com métricas

## 🧪 Testes

### Rodar Testes Unitários

```bash
pnpm test
```

### Testar Conexão MT5

```bash
python scripts/mt5_connector.py
```

Se conectar com sucesso, você verá:
```
✅ Conectado à conta: 12345678
   Servidor: MetaQuotes-Demo
   Saldo: $10000.00
```

## 🚨 Troubleshooting

### Erro: "MT5 initialization failed"

- Certifique-se de que MetaTrader 5 está aberto
- Verifique se as credenciais estão corretas em `.env`

### Erro: "Telegram bot token invalid"

- Verifique se o token está correto em `TELEGRAM_BOT_TOKEN`
- Crie um novo bot em @BotFather no Telegram

### Erro: "Database connection failed"

- Verifique a string de conexão em `DATABASE_URL`
- Certifique-se de que o banco de dados está rodando

## 📚 Documentação

- [Smart Money Concepts - Guia Completo](https://example.com)
- [API Telegram Bot](https://core.telegram.org/bots/api)
- [MetaTrader 5 Python API](https://www.mql5.com/en/docs/integration/python_metatrader5)

## 🤝 Contribuindo

Contribuições são bem-vindas! Por favor:

1. Faça um fork do projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo LICENSE para mais detalhes.

## 🎓 Créditos

Desenvolvido com ❤️ usando:
- React 19 + Tailwind CSS 4
- Express.js + tRPC
- MetaTrader 5 Python API
- Telegram Bot API
- Drizzle ORM

## 📞 Suporte

Para suporte, abra uma issue no GitHub ou entre em contato via Telegram.

---

**Desenvolvido por Manus AI para Vitor Criou Abud** 🚀

Última atualização: Janeiro 2026
