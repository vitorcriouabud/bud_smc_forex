# Bud SMC Forex - TODO

## Fase 1: Arquitetura e Banco de Dados
- [x] Definir schema de banco de dados (pares, sinais, backtests, histórico)
- [x] Criar tabelas Drizzle para armazenar Order Blocks, FVGs, BOS, CHoCH
- [x] Implementar tabelas de configuração de usuário (pares monitorados, timeframes)
- [x] Criar tabelas de histórico de sinais e performance

## Fase 2: Engine de Análise SMC
- [x] Implementar detector de Order Blocks (OB) baseado em volume e estrutura de preço
- [x] Implementar detector de Fair Value Gaps (FVG)
- [x] Implementar detector de Break of Structure (BOS)
- [x] Implementar detector de Change of Character (CHoCH)
- [x] Criar sistema de confluência de sinais (múltiplos timeframes)
- [x] Implementar cálculo automático de stop loss baseado em estrutura

## Fase 3: Integração com API Forex
- [ ] Configurar conexão com OANDA API para dados em tempo real
- [ ] Implementar fetcher de dados históricos (M15, H1, H4, D1)
- [ ] Criar sistema de cache de dados para evitar rate limiting
- [ ] Implementar validação e tratamento de erros da API

## Fase 4: Dashboard Web
- [ ] Criar layout do dashboard com visualização de gráficos
- [ ] Integrar biblioteca de gráficos (TradingView Lightweight Charts ou similar)
- [ ] Implementar visualização de Order Blocks nos gráficos
- [ ] Implementar visualização de FVGs nos gráficos
- [ ] Criar painel de sinais em tempo real
- [ ] Criar histórico de sinais com filtros
- [ ] Implementar configuração de pares e timeframes monitorados

## Fase 5: Bot Telegram
- [ ] Configurar bot Telegram com token
- [ ] Implementar comandos básicos (/start, /help, /status)
- [ ] Implementar comando para listar sinais recentes
- [ ] Implementar comando para configurar alertas
- [ ] Implementar envio de alertas automáticos via Telegram
- [ ] Implementar comando para análise manual de um par

## Fase 6: Sistema de Backtesting
- [ ] Implementar engine de backtesting com dados históricos
- [ ] Criar interface para configurar parâmetros de backtest
- [ ] Implementar cálculo de métricas (win rate, profit factor, drawdown)
- [ ] Criar visualização de resultados de backtest
- [ ] Implementar salvamento de resultados de backtest no banco de dados

## Fase 7: Integração com LLM
- [ ] Implementar análise contextual de mercado com LLM
- [ ] Criar prompts para interpretação de padrões SMC
- [ ] Implementar geração de relatórios em linguagem natural
- [ ] Integrar análise LLM com sistema de alertas

## Fase 8: Notificações e Gerenciamento de Risco
- [ ] Implementar sistema de notificações em tempo real
- [ ] Configurar alertas por email
- [ ] Implementar gerenciamento de risco com cálculo de posição
- [ ] Criar sistema de logging de todas as operações
- [ ] Implementar histórico de performance

## Fase 9: Testes e Entrega
- [ ] Testes unitários para engine SMC
- [ ] Testes de integração com API Forex
- [ ] Testes do bot Telegram
- [ ] Validação completa do sistema
- [ ] Documentação final e guia de uso
