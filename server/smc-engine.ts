/**
 * Smart Money Concepts (SMC) Analysis Engine
 * Detecta Order Blocks, Fair Value Gaps, Break of Structure e Change of Character
 */

export interface Candle {
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume?: number;
}

export interface OrderBlockData {
  type: "BUY" | "SELL";
  highPrice: number;
  lowPrice: number;
  timestamp: number;
  strength: number; // 1-10
  volume?: number;
}

export interface FairValueGapData {
  type: "UP" | "DOWN";
  highPrice: number;
  lowPrice: number;
  midPrice: number;
  timestamp: number;
}

export interface BreakOfStructureData {
  type: "BULLISH" | "BEARISH";
  price: number;
  timestamp: number;
  confirmed: boolean;
}

export interface ChangeOfCharacterData {
  type: "BULLISH" | "BEARISH";
  price: number;
  timestamp: number;
}

export class SMCEngine {
  /**
   * Detecta Order Blocks (blocos de liquidez onde grandes ordens foram executadas)
   * Order Blocks são formados quando há uma mudança de direção com volume significativo
   */
  static detectOrderBlocks(candles: Candle[]): OrderBlockData[] {
    const orderBlocks: OrderBlockData[] = [];
    
    if (candles.length < 3) return orderBlocks;
    
    for (let i = 2; i < candles.length; i++) {
      const prev2 = candles[i - 2];
      const prev1 = candles[i - 1];
      const current = candles[i];
      
      // Detectar mudança de tendência com volume
      const avgVolume = ((prev2.volume || 0) + (prev1.volume || 0)) / 2;
      const volumeMultiplier = current.volume ? current.volume / avgVolume : 1;
      
      // BUY Order Block: Reversão de baixa para alta
      if (prev2.close > prev2.open && // Vela anterior de alta
          prev1.close < prev1.open && // Vela de reversão (baixa)
          current.close > current.open && // Vela de confirmação (alta)
          volumeMultiplier > 1.2) { // Volume significativo
        
        const strength = Math.min(10, Math.round(volumeMultiplier * 5));
        
        orderBlocks.push({
          type: "BUY",
          highPrice: Math.max(prev1.high, current.high),
          lowPrice: Math.min(prev1.low, current.low),
          timestamp: current.timestamp,
          strength,
          volume: current.volume,
        });
      }
      
      // SELL Order Block: Reversão de alta para baixa
      if (prev2.close < prev2.open && // Vela anterior de baixa
          prev1.close > prev1.open && // Vela de reversão (alta)
          current.close < current.open && // Vela de confirmação (baixa)
          volumeMultiplier > 1.2) { // Volume significativo
        
        const strength = Math.min(10, Math.round(volumeMultiplier * 5));
        
        orderBlocks.push({
          type: "SELL",
          highPrice: Math.max(prev1.high, current.high),
          lowPrice: Math.min(prev1.low, current.low),
          timestamp: current.timestamp,
          strength,
          volume: current.volume,
        });
      }
    }
    
    return orderBlocks;
  }
  
  /**
   * Detecta Fair Value Gaps (FVGs) - áreas de desequilíbrio no preço
   * FVGs ocorrem quando há um gap entre velas sem preenchimento
   */
  static detectFairValueGaps(candles: Candle[]): FairValueGapData[] {
    const fvgs: FairValueGapData[] = [];
    
    if (candles.length < 2) return fvgs;
    
    for (let i = 1; i < candles.length; i++) {
      const prev = candles[i - 1];
      const current = candles[i];
      
      // FVG UP: Gap para cima (low da vela atual > high da vela anterior)
      if (current.low > prev.high) {
        const midPrice = (current.low + prev.high) / 2;
        
        fvgs.push({
          type: "UP",
          highPrice: current.low,
          lowPrice: prev.high,
          midPrice,
          timestamp: current.timestamp,
        });
      }
      
      // FVG DOWN: Gap para baixo (high da vela atual < low da vela anterior)
      if (current.high < prev.low) {
        const midPrice = (current.high + prev.low) / 2;
        
        fvgs.push({
          type: "DOWN",
          highPrice: prev.low,
          lowPrice: current.high,
          midPrice,
          timestamp: current.timestamp,
        });
      }
    }
    
    return fvgs;
  }
  
  /**
   * Detecta Break of Structure (BOS) - rompimento de estrutura de preço
   * BOS indica uma mudança na direção da tendência
   */
  static detectBreakOfStructure(candles: Candle[]): BreakOfStructureData[] {
    const bosPatterns: BreakOfStructureData[] = [];
    
    if (candles.length < 5) return bosPatterns;
    
    // Encontrar altos e baixos locais
    for (let i = 2; i < candles.length - 2; i++) {
      const prev2 = candles[i - 2];
      const prev1 = candles[i - 1];
      const current = candles[i];
      const next1 = candles[i + 1];
      const next2 = candles[i + 2];
      
      // BULLISH BOS: Rompimento de alta (low anterior é quebrado para cima)
      const localLow = Math.min(prev2.low, prev1.low, current.low);
      const localHigh = Math.max(prev2.high, prev1.high, current.high);
      
      if (next1.close > localHigh && next1.low > localLow) {
        bosPatterns.push({
          type: "BULLISH",
          price: localHigh,
          timestamp: next1.timestamp,
          confirmed: next2.close > localHigh,
        });
      }
      
      // BEARISH BOS: Rompimento de baixa (high anterior é quebrado para baixo)
      if (next1.close < localLow && next1.high < localHigh) {
        bosPatterns.push({
          type: "BEARISH",
          price: localLow,
          timestamp: next1.timestamp,
          confirmed: next2.close < localLow,
        });
      }
    }
    
    return bosPatterns;
  }
  
  /**
   * Detecta Change of Character (CHoCH) - mudança de caráter do mercado
   * CHoCH indica uma mudança mais significativa na estrutura de preço
   */
  static detectChangeOfCharacter(candles: Candle[]): ChangeOfCharacterData[] {
    const chochs: ChangeOfCharacterData[] = [];
    
    if (candles.length < 10) return chochs;
    
    // Analisar mudanças na estrutura de altos e baixos
    for (let i = 5; i < candles.length - 2; i++) {
      const window = candles.slice(i - 5, i + 3);
      
      // Calcular tendência local
      const highs = window.map(c => c.high);
      const lows = window.map(c => c.low);
      
      const maxHigh = Math.max(...highs);
      const minLow = Math.min(...lows);
      
      // BULLISH CHoCH: Série de altos e baixos crescentes quebrada
      const bullishTrend = window.slice(0, 5).every((c, idx, arr) => {
        if (idx === 0) return true;
        return c.high >= arr[idx - 1].high && c.low >= arr[idx - 1].low;
      });
      
      if (bullishTrend && window[5].high > maxHigh && window[5].low > minLow) {
        chochs.push({
          type: "BULLISH",
          price: maxHigh,
          timestamp: window[5].timestamp,
        });
      }
      
      // BEARISH CHoCH: Série de altos e baixos decrescentes quebrada
      const bearishTrend = window.slice(0, 5).every((c, idx, arr) => {
        if (idx === 0) return true;
        return c.high <= arr[idx - 1].high && c.low <= arr[idx - 1].low;
      });
      
      if (bearishTrend && window[5].high < maxHigh && window[5].low < minLow) {
        chochs.push({
          type: "BEARISH",
          price: minLow,
          timestamp: window[5].timestamp,
        });
      }
    }
    
    return chochs;
  }
  
  /**
   * Calcula Stop Loss baseado na estrutura de mercado SMC
   */
  static calculateStopLoss(
    entryPrice: number,
    signalType: "BUY" | "SELL",
    recentLows: number[],
    recentHighs: number[]
  ): number {
    if (signalType === "BUY") {
      // Para BUY, stop loss é abaixo do low mais recente
      const recentLow = Math.min(...recentLows);
      const buffer = (entryPrice - recentLow) * 0.1; // 10% de buffer
      return recentLow - buffer;
    } else {
      // Para SELL, stop loss é acima do high mais recente
      const recentHigh = Math.max(...recentHighs);
      const buffer = (recentHigh - entryPrice) * 0.1; // 10% de buffer
      return recentHigh + buffer;
    }
  }
  
  /**
   * Calcula Take Profit baseado em risco/recompensa
   */
  static calculateTakeProfit(
    entryPrice: number,
    stopLoss: number,
    riskRewardRatio: number = 2
  ): number {
    const riskDistance = Math.abs(entryPrice - stopLoss);
    return entryPrice + riskDistance * riskRewardRatio;
  }
  
  /**
   * Detecta confluência de sinais SMC para aumentar confiabilidade
   */
  static calculateConfluence(
    orderBlocks: OrderBlockData[],
    fvgs: FairValueGapData[],
    bosPatterns: BreakOfStructureData[],
    chochs: ChangeOfCharacterData[],
    entryPrice: number
  ): number {
    let confidence = 0;
    const threshold = 0.5; // 50 pips de tolerância
    
    // Order Block próximo ao entry
    const nearbyOB = orderBlocks.some(ob => 
      Math.abs(entryPrice - (ob.highPrice + ob.lowPrice) / 2) < threshold
    );
    if (nearbyOB) confidence += 25;
    
    // FVG próximo ao entry
    const nearbyFVG = fvgs.some(fvg => 
      Math.abs(entryPrice - fvg.midPrice) < threshold
    );
    if (nearbyFVG) confidence += 25;
    
    // BOS confirmado
    const confirmedBOS = bosPatterns.some(bos => bos.confirmed);
    if (confirmedBOS) confidence += 25;
    
    // CHoCH presente
    if (chochs.length > 0) confidence += 25;
    
    return Math.min(100, confidence);
  }
}
