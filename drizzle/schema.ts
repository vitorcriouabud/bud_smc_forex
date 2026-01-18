import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Configuração de pares monitorados pelo usuário
 */
export const monitoredPairs = mysqlTable("monitored_pairs", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id),
  pair: varchar("pair", { length: 10 }).notNull(), // EUR/USD, GBP/USD, etc
  timeframes: varchar("timeframes", { length: 255 }).notNull(), // M15,H1,H4,D1
  enabled: int("enabled").default(1).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type MonitoredPair = typeof monitoredPairs.$inferSelect;
export type InsertMonitoredPair = typeof monitoredPairs.$inferInsert;

/**
 * Order Blocks detectados
 */
export const orderBlocks = mysqlTable("order_blocks", {
  id: int("id").autoincrement().primaryKey(),
  pair: varchar("pair", { length: 10 }).notNull(),
  timeframe: varchar("timeframe", { length: 5 }).notNull(), // M15, H1, H4, D1
  type: varchar("type", { length: 10 }).notNull(), // BUY, SELL
  highPrice: varchar("highPrice", { length: 20 }).notNull(),
  lowPrice: varchar("lowPrice", { length: 20 }).notNull(),
  timestamp: timestamp("timestamp").notNull(),
  strength: int("strength").notNull(), // 1-10, força do OB
  volume: varchar("volume", { length: 20 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type OrderBlock = typeof orderBlocks.$inferSelect;
export type InsertOrderBlock = typeof orderBlocks.$inferInsert;

/**
 * Fair Value Gaps detectados
 */
export const fairValueGaps = mysqlTable("fair_value_gaps", {
  id: int("id").autoincrement().primaryKey(),
  pair: varchar("pair", { length: 10 }).notNull(),
  timeframe: varchar("timeframe", { length: 5 }).notNull(),
  type: varchar("type", { length: 10 }).notNull(), // UP, DOWN
  highPrice: varchar("highPrice", { length: 20 }).notNull(),
  lowPrice: varchar("lowPrice", { length: 20 }).notNull(),
  midPrice: varchar("midPrice", { length: 20 }).notNull(),
  timestamp: timestamp("timestamp").notNull(),
  filled: int("filled").default(0).notNull(), // Se o FVG foi preenchido
  filledAt: timestamp("filledAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type FairValueGap = typeof fairValueGaps.$inferSelect;
export type InsertFairValueGap = typeof fairValueGaps.$inferInsert;

/**
 * Break of Structure detectados
 */
export const breakOfStructure = mysqlTable("break_of_structure", {
  id: int("id").autoincrement().primaryKey(),
  pair: varchar("pair", { length: 10 }).notNull(),
  timeframe: varchar("timeframe", { length: 5 }).notNull(),
  type: varchar("type", { length: 10 }).notNull(), // BULLISH, BEARISH
  price: varchar("price", { length: 20 }).notNull(),
  timestamp: timestamp("timestamp").notNull(),
  confirmed: int("confirmed").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type BreakOfStructure = typeof breakOfStructure.$inferSelect;
export type InsertBreakOfStructure = typeof breakOfStructure.$inferInsert;

/**
 * Sinais de trading (confluência de múltiplos padrões SMC)
 */
export const tradingSignals = mysqlTable("trading_signals", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id),
  pair: varchar("pair", { length: 10 }).notNull(),
  timeframe: varchar("timeframe", { length: 5 }).notNull(),
  type: varchar("type", { length: 10 }).notNull(), // BUY, SELL
  entryPrice: varchar("entryPrice", { length: 20 }).notNull(),
  stopLoss: varchar("stopLoss", { length: 20 }).notNull(),
  takeProfit: varchar("takeProfit", { length: 20 }).notNull(),
  confidence: int("confidence").notNull(), // 1-100, nível de confiança
  patterns: varchar("patterns", { length: 255 }).notNull(), // OB,FVG,BOS,CHoCH
  llmAnalysis: text("llmAnalysis"), // Análise gerada por LLM
  status: varchar("status", { length: 20 }).default("OPEN").notNull(), // OPEN, CLOSED, CANCELLED
  exitPrice: varchar("exitPrice", { length: 20 }),
  profitLoss: varchar("profitLoss", { length: 20 }),
  timestamp: timestamp("timestamp").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type TradingSignal = typeof tradingSignals.$inferSelect;
export type InsertTradingSignal = typeof tradingSignals.$inferInsert;

/**
 * Resultados de backtesting
 */
export const backtestResults = mysqlTable("backtest_results", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id),
  pair: varchar("pair", { length: 10 }).notNull(),
  timeframe: varchar("timeframe", { length: 5 }).notNull(),
  startDate: timestamp("startDate").notNull(),
  endDate: timestamp("endDate").notNull(),
  totalTrades: int("totalTrades").notNull(),
  winningTrades: int("winningTrades").notNull(),
  losingTrades: int("losingTrades").notNull(),
  winRate: varchar("winRate", { length: 10 }).notNull(), // Percentual
  profitFactor: varchar("profitFactor", { length: 10 }).notNull(),
  totalProfit: varchar("totalProfit", { length: 20 }).notNull(),
  maxDrawdown: varchar("maxDrawdown", { length: 10 }).notNull(),
  parameters: text("parameters"), // JSON com parâmetros usados
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type BacktestResult = typeof backtestResults.$inferSelect;
export type InsertBacktestResult = typeof backtestResults.$inferInsert;

/**
 * Configurações de alertas do usuário
 */
export const alertSettings = mysqlTable("alert_settings", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id),
  telegramChatId: varchar("telegramChatId", { length: 50 }),
  emailAddress: varchar("emailAddress", { length: 320 }),
  minConfidence: int("minConfidence").default(70).notNull(), // Confiança mínima para alertar
  enableOrderBlockAlerts: int("enableOrderBlockAlerts").default(1).notNull(),
  enableFVGAlerts: int("enableFVGAlerts").default(1).notNull(),
  enableBOSAlerts: int("enableBOSAlerts").default(1).notNull(),
  enableEmailAlerts: int("enableEmailAlerts").default(0).notNull(),
  enableTelegramAlerts: int("enableTelegramAlerts").default(1).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type AlertSettings = typeof alertSettings.$inferSelect;
export type InsertAlertSettings = typeof alertSettings.$inferInsert;

/**
 * Histórico de preços em cache para análise rápida
 */
export const priceHistory = mysqlTable("price_history", {
  id: int("id").autoincrement().primaryKey(),
  pair: varchar("pair", { length: 10 }).notNull(),
  timeframe: varchar("timeframe", { length: 5 }).notNull(),
  timestamp: timestamp("timestamp").notNull(),
  open: varchar("open", { length: 20 }).notNull(),
  high: varchar("high", { length: 20 }).notNull(),
  low: varchar("low", { length: 20 }).notNull(),
  close: varchar("close", { length: 20 }).notNull(),
  volume: varchar("volume", { length: 20 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type PriceHistory = typeof priceHistory.$inferSelect;
export type InsertPriceHistory = typeof priceHistory.$inferInsert;