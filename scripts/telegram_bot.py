#!/usr/bin/env python3
"""
Bot Telegram para Bud SMC Forex
Recebe comandos e envia alertas de oportunidades de trading
"""

import os
import logging
from telegram import Update, InlineKeyboardButton, InlineKeyboardMarkup
from telegram.ext import Application, CommandHandler, MessageHandler, filters, ContextTypes, CallbackQueryHandler
from telegram.constants import ChatAction
from datetime import datetime
import requests
import json

# Configurar logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Configuração
TELEGRAM_BOT_TOKEN = os.getenv("TELEGRAM_BOT_TOKEN", "")
SERVER_URL = os.getenv("SERVER_URL", "http://localhost:3000")

class BudTelegramBot:
    def __init__(self, bot_token: str, server_url: str):
        """
        Inicializa o bot Telegram
        
        Args:
            bot_token: Token do bot Telegram
            server_url: URL do servidor web
        """
        self.bot_token = bot_token
        self.server_url = server_url
        self.application = None
    
    async def start(self, update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
        """Comando /start"""
        user = update.effective_user
        
        welcome_message = f"""
🛸 **Bem-vindo ao Bud SMC Forex!**

Olá {user.first_name}! Sou a IA autônoma de trading baseada em Smart Money Concepts.

**Comandos disponíveis:**
/help - Ver todos os comandos
/status - Status do sistema
/signals - Últimos sinais detectados
/pairs - Pares monitorados
/backtest - Executar backtest
/analyze - Analisar um par específico
/alerts - Configurar alertas
/performance - Ver performance dos sinais

Estou pronto para ajudar você a operar Forex com precisão! 🚀
        """
        
        await update.message.reply_text(welcome_message, parse_mode='Markdown')
        logger.info(f"Usuário iniciou: {user.first_name} ({user.id})")
    
    async def help_command(self, update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
        """Comando /help"""
        help_text = """
**📚 Guia de Comandos - Bud SMC Forex**

**Análise em Tempo Real:**
/status - Verifica status do sistema e conexão MT5
/signals - Mostra últimos sinais SMC detectados
/analyze EURUSD - Analisa um par específico (ex: /analyze EURUSD)

**Configuração:**
/pairs - Lista pares sendo monitorados
/alerts - Configura alertas (confiança mínima, tipos)
/config - Edita configurações gerais

**Backtesting:**
/backtest EURUSD H1 - Executa backtest para um par/timeframe
/performance - Mostra performance histórica dos sinais

**Padrões SMC Detectados:**
🔷 **Order Blocks (OB)** - Blocos de liquidez
🔶 **Fair Value Gaps (FVG)** - Áreas de desequilíbrio
📊 **Break of Structure (BOS)** - Rompimentos de estrutura
🔄 **Change of Character (CHoCH)** - Mudanças de caráter

**Exemplo de Sinal:**
```
📈 SINAL DE COMPRA - EURUSD H1
Entry: 1.0850
Stop Loss: 1.0820
Take Profit: 1.0920
Confiança: 85%
Padrões: OB + FVG + BOS
```

Precisa de ajuda com algo específico? Envie uma mensagem! 💬
        """
        
        await update.message.reply_text(help_text, parse_mode='Markdown')
    
    async def status_command(self, update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
        """Comando /status"""
        await update.message.send_chat_action(ChatAction.TYPING)
        
        try:
            # Chamar endpoint de status do servidor
            response = requests.get(f"{self.server_url}/api/status", timeout=5)
            
            if response.status_code == 200:
                data = response.json()
                status_message = f"""
✅ **Status do Sistema**

🖥️ Servidor: Online
🔗 MetaTrader 5: {'Conectado ✅' if data.get('mt5_connected') else 'Desconectado ❌'}
📊 Sinais em Cache: {data.get('cached_signals', 0)}
⏱️ Última Atualização: {data.get('last_update', 'N/A')}
📈 Pares Monitorados: {data.get('monitored_pairs_count', 0)}

🟢 Sistema operacional e pronto para análise!
                """
            else:
                status_message = "❌ Erro ao conectar com o servidor"
        
        except Exception as e:
            logger.error(f"Erro ao obter status: {e}")
            status_message = f"❌ Erro: {str(e)}"
        
        await update.message.reply_text(status_message, parse_mode='Markdown')
    
    async def signals_command(self, update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
        """Comando /signals"""
        await update.message.send_chat_action(ChatAction.TYPING)
        
        try:
            # Chamar endpoint de sinais
            response = requests.get(f"{self.server_url}/api/signals?limit=5", timeout=5)
            
            if response.status_code == 200:
                signals = response.json()
                
                if not signals:
                    await update.message.reply_text("📭 Nenhum sinal detectado nos últimos sinais")
                    return
                
                message = "**📊 Últimos Sinais SMC Detectados**\n\n"
                
                for signal in signals:
                    emoji = "📈" if signal['type'] == "BUY" else "📉"
                    message += f"""
{emoji} **{signal['type']}** - {signal['pair']} {signal['timeframe']}
Entry: {signal['entryPrice']}
SL: {signal['stopLoss']} | TP: {signal['takeProfit']}
Confiança: {signal['confidence']}%
Padrões: {signal['patterns']}
Hora: {signal['timestamp']}
━━━━━━━━━━━━━━━━━━
"""
                
                await update.message.reply_text(message, parse_mode='Markdown')
            else:
                await update.message.reply_text("❌ Erro ao obter sinais")
        
        except Exception as e:
            logger.error(f"Erro ao obter sinais: {e}")
            await update.message.reply_text(f"❌ Erro: {str(e)}")
    
    async def analyze_command(self, update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
        """Comando /analyze PAIR"""
        if not context.args:
            await update.message.reply_text("❌ Use: /analyze EURUSD")
            return
        
        pair = context.args[0].upper()
        await update.message.send_chat_action(ChatAction.TYPING)
        
        try:
            # Chamar endpoint de análise
            response = requests.post(
                f"{self.server_url}/api/analyze",
                json={"pair": pair},
                timeout=10
            )
            
            if response.status_code == 200:
                analysis = response.json()
                
                message = f"""
**🔍 Análise SMC - {pair}**

**Order Blocks Detectados:** {analysis.get('order_blocks_count', 0)}
**Fair Value Gaps:** {analysis.get('fvgs_count', 0)}
**Break of Structure:** {analysis.get('bos_count', 0)}
**Change of Character:** {analysis.get('choch_count', 0)}

**Última Vela:**
Open: {analysis.get('last_candle', {}).get('open', 'N/A')}
High: {analysis.get('last_candle', {}).get('high', 'N/A')}
Low: {analysis.get('last_candle', {}).get('low', 'N/A')}
Close: {analysis.get('last_candle', {}).get('close', 'N/A')}

**Recomendação:** {analysis.get('recommendation', 'Aguardando mais dados')}
                """
                
                await update.message.reply_text(message, parse_mode='Markdown')
            else:
                await update.message.reply_text("❌ Erro ao analisar par")
        
        except Exception as e:
            logger.error(f"Erro ao analisar: {e}")
            await update.message.reply_text(f"❌ Erro: {str(e)}")
    
    async def pairs_command(self, update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
        """Comando /pairs"""
        try:
            response = requests.get(f"{self.server_url}/api/monitored-pairs", timeout=5)
            
            if response.status_code == 200:
                pairs = response.json()
                
                message = "**📊 Pares Sendo Monitorados**\n\n"
                
                for pair in pairs:
                    message += f"✅ {pair['pair']} - Timeframes: {pair['timeframes']}\n"
                
                await update.message.reply_text(message, parse_mode='Markdown')
            else:
                await update.message.reply_text("❌ Erro ao obter pares")
        
        except Exception as e:
            logger.error(f"Erro ao obter pares: {e}")
            await update.message.reply_text(f"❌ Erro: {str(e)}")
    
    async def handle_message(self, update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
        """Trata mensagens de texto livre"""
        user_message = update.message.text
        
        logger.info(f"Mensagem recebida: {user_message}")
        
        # Resposta padrão
        response = f"""
Recebi sua mensagem: "{user_message}"

Para ver os comandos disponíveis, use /help

Ou envie uma pergunta sobre:
- Status do sistema
- Últimos sinais
- Análise de um par
- Configuração de alertas
        """
        
        await update.message.reply_text(response)
    
    async def send_alert(self, chat_id: int, message: str) -> bool:
        """
        Envia alerta para um chat
        
        Args:
            chat_id: ID do chat Telegram
            message: Mensagem a enviar
        
        Returns:
            True se enviado com sucesso
        """
        try:
            if not self.application:
                return False
            
            await self.application.bot.send_message(
                chat_id=chat_id,
                text=message,
                parse_mode='Markdown'
            )
            logger.info(f"Alerta enviado para chat {chat_id}")
            return True
        
        except Exception as e:
            logger.error(f"Erro ao enviar alerta: {e}")
            return False
    
    async def run(self) -> None:
        """Inicia o bot"""
        if not self.bot_token:
            logger.error("TELEGRAM_BOT_TOKEN não configurado!")
            raise Exception("Bot token not configured")
        
        # Criar aplicação
        self.application = Application.builder().token(self.bot_token).build()
        
        # Adicionar handlers
        self.application.add_handler(CommandHandler("start", self.start))
        self.application.add_handler(CommandHandler("help", self.help_command))
        self.application.add_handler(CommandHandler("status", self.status_command))
        self.application.add_handler(CommandHandler("signals", self.signals_command))
        self.application.add_handler(CommandHandler("analyze", self.analyze_command))
        self.application.add_handler(CommandHandler("pairs", self.pairs_command))
        self.application.add_handler(MessageHandler(filters.TEXT & ~filters.COMMAND, self.handle_message))
        
        # Iniciar bot
        logger.info("Iniciando bot Telegram...")
        await self.application.initialize()
        await self.application.start()
        await self.application.updater.start_polling()
        
        logger.info("Bot Telegram rodando!")
        await self.application.updater.idle()


def main():
    """Função principal"""
    import asyncio
    
    if not TELEGRAM_BOT_TOKEN:
        print("❌ Erro: TELEGRAM_BOT_TOKEN não configurado!")
        print("Configure a variável de ambiente TELEGRAM_BOT_TOKEN")
        return
    
    print("🚀 Iniciando Bot Telegram Bud SMC Forex...")
    print(f"   Token: {TELEGRAM_BOT_TOKEN[:10]}...")
    print(f"   Servidor: {SERVER_URL}")
    
    bot = BudTelegramBot(TELEGRAM_BOT_TOKEN, SERVER_URL)
    
    try:
        asyncio.run(bot.run())
    except KeyboardInterrupt:
        print("\n❌ Bot interrompido pelo usuário")
    except Exception as e:
        print(f"❌ Erro: {e}")


if __name__ == "__main__":
    main()
