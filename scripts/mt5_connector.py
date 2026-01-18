#!/usr/bin/env python3
"""
MetaTrader 5 Connector
Coleta dados de Forex em tempo real do MT5 e envia para o servidor
"""

import MetaTrader5 as mt5
import pandas as pd
from datetime import datetime, timedelta
import requests
import json
import time
import logging
from typing import List, Dict, Optional

# Configurar logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

class MT5Connector:
    def __init__(self, server_url: str = "http://localhost:3000"):
        """
        Inicializa o conector MT5
        
        Args:
            server_url: URL do servidor web (padrão: localhost:3000)
        """
        self.server_url = server_url
        self.api_endpoint = f"{server_url}/api/trpc"
        
        # Inicializar MT5
        if not mt5.initialize():
            logger.error("Falha ao inicializar MetaTrader 5")
            raise Exception("MT5 initialization failed")
        
        logger.info("MetaTrader 5 inicializado com sucesso")
    
    def get_candles(self, symbol: str, timeframe: str, count: int = 500) -> Optional[List[Dict]]:
        """
        Obtém velas histórico do MT5
        
        Args:
            symbol: Par de moedas (ex: "EURUSD")
            timeframe: Timeframe (M15, H1, H4, D1)
            count: Número de velas a recuperar
        
        Returns:
            Lista de velas com OHLCV
        """
        try:
            # Converter timeframe para MT5 constant
            timeframe_map = {
                "M15": mt5.TIMEFRAME_M15,
                "H1": mt5.TIMEFRAME_H1,
                "H4": mt5.TIMEFRAME_H4,
                "D1": mt5.TIMEFRAME_D1,
            }
            
            tf = timeframe_map.get(timeframe)
            if not tf:
                logger.error(f"Timeframe inválido: {timeframe}")
                return None
            
            # Obter velas
            rates = mt5.copy_rates_from_pos(symbol, tf, 0, count)
            
            if rates is None or len(rates) == 0:
                logger.warning(f"Nenhuma vela obtida para {symbol} {timeframe}")
                return None
            
            # Converter para formato JSON
            candles = []
            for rate in rates:
                candle = {
                    "timestamp": int(rate['time']) * 1000,  # Converter para ms
                    "open": float(rate['open']),
                    "high": float(rate['high']),
                    "low": float(rate['low']),
                    "close": float(rate['close']),
                    "volume": int(rate['tick_volume']),
                }
                candles.append(candle)
            
            logger.info(f"Obtidas {len(candles)} velas para {symbol} {timeframe}")
            return candles
        
        except Exception as e:
            logger.error(f"Erro ao obter velas: {e}")
            return None
    
    def send_candles_to_server(self, symbol: str, timeframe: str, candles: List[Dict]) -> bool:
        """
        Envia velas para o servidor para análise
        
        Args:
            symbol: Par de moedas
            timeframe: Timeframe
            candles: Lista de velas
        
        Returns:
            True se enviado com sucesso
        """
        try:
            payload = {
                "symbol": symbol,
                "timeframe": timeframe,
                "candles": candles,
                "timestamp": datetime.now().isoformat(),
            }
            
            # Enviar para servidor
            response = requests.post(
                f"{self.server_url}/api/analyze-candles",
                json=payload,
                timeout=10
            )
            
            if response.status_code == 200:
                logger.info(f"Velas enviadas com sucesso para {symbol} {timeframe}")
                return True
            else:
                logger.error(f"Erro ao enviar velas: {response.status_code}")
                return False
        
        except Exception as e:
            logger.error(f"Erro ao enviar velas para servidor: {e}")
            return False
    
    def monitor_pairs(self, pairs: List[str], timeframes: List[str], interval: int = 60):
        """
        Monitora pares continuamente e envia dados para análise
        
        Args:
            pairs: Lista de pares (ex: ["EURUSD", "GBPUSD"])
            timeframes: Lista de timeframes (ex: ["M15", "H1", "H4", "D1"])
            interval: Intervalo em segundos entre verificações
        """
        logger.info(f"Iniciando monitoramento de {len(pairs)} pares")
        
        try:
            while True:
                for pair in pairs:
                    for timeframe in timeframes:
                        # Obter velas
                        candles = self.get_candles(pair, timeframe)
                        
                        if candles:
                            # Enviar para servidor
                            self.send_candles_to_server(pair, timeframe, candles)
                
                logger.info(f"Aguardando {interval}s até próxima verificação...")
                time.sleep(interval)
        
        except KeyboardInterrupt:
            logger.info("Monitoramento interrompido pelo usuário")
        except Exception as e:
            logger.error(f"Erro no monitoramento: {e}")
        finally:
            mt5.shutdown()
            logger.info("MetaTrader 5 desconectado")
    
    def get_account_info(self) -> Optional[Dict]:
        """
        Obtém informações da conta MT5
        
        Returns:
            Dicionário com informações da conta
        """
        try:
            account_info = mt5.account_info()
            
            if account_info is None:
                logger.error("Falha ao obter informações da conta")
                return None
            
            info = {
                "login": account_info.login,
                "server": account_info.server,
                "balance": account_info.balance,
                "equity": account_info.equity,
                "margin": account_info.margin,
                "margin_free": account_info.margin_free,
                "margin_level": account_info.margin_level,
            }
            
            logger.info(f"Conta: {info['login']} | Saldo: {info['balance']}")
            return info
        
        except Exception as e:
            logger.error(f"Erro ao obter informações da conta: {e}")
            return None


def main():
    """
    Função principal para testar o conector
    """
    try:
        # Inicializar conector
        connector = MT5Connector(server_url="http://localhost:3000")
        
        # Obter informações da conta
        account_info = connector.get_account_info()
        
        if account_info:
            print(f"\n✅ Conectado à conta: {account_info['login']}")
            print(f"   Servidor: {account_info['server']}")
            print(f"   Saldo: ${account_info['balance']:.2f}")
            print(f"   Equity: ${account_info['equity']:.2f}")
        
        # Testar coleta de velas
        print("\n📊 Testando coleta de velas...")
        candles = connector.get_candles("EURUSD", "H1", count=10)
        
        if candles:
            print(f"✅ Obtidas {len(candles)} velas para EURUSD H1")
            print(f"   Última vela: Close={candles[-1]['close']:.5f}")
        
        # Iniciar monitoramento
        print("\n🚀 Iniciando monitoramento contínuo...")
        print("   Pares: EURUSD, GBPUSD, USDJPY")
        print("   Timeframes: M15, H1, H4, D1")
        print("   Intervalo: 60 segundos")
        print("\n   Pressione Ctrl+C para parar\n")
        
        pairs = ["EURUSD", "GBPUSD", "USDJPY"]
        timeframes = ["M15", "H1", "H4", "D1"]
        
        connector.monitor_pairs(pairs, timeframes, interval=60)
    
    except Exception as e:
        logger.error(f"Erro: {e}")
        print(f"❌ Erro: {e}")


if __name__ == "__main__":
    main()
