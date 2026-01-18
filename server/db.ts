import { eq, and, desc, gte, lte } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  InsertUser, 
  users,
  InsertMonitoredPair,
  monitoredPairs,
  InsertOrderBlock,
  orderBlocks,
  InsertFairValueGap,
  fairValueGaps,
  InsertBreakOfStructure,
  breakOfStructure,
  InsertTradingSignal,
  tradingSignals,
  InsertBacktestResult,
  backtestResults,
  InsertAlertSettings,
  alertSettings,
  InsertPriceHistory,
  priceHistory,
  TradingSignal,
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// SMC Analysis Helpers

export async function addOrderBlock(data: InsertOrderBlock) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(orderBlocks).values(data);
  return result;
}

export async function getOrderBlocksByPair(pair: string, timeframe: string, limit: number = 50) {
  const db = await getDb();
  if (!db) return [];
  
  const result = await db
    .select()
    .from(orderBlocks)
    .where(and(eq(orderBlocks.pair, pair), eq(orderBlocks.timeframe, timeframe)))
    .orderBy(desc(orderBlocks.timestamp))
    .limit(limit);
  
  return result;
}

export async function addFairValueGap(data: InsertFairValueGap) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(fairValueGaps).values(data);
  return result;
}

export async function getFairValueGapsByPair(pair: string, timeframe: string, limit: number = 50) {
  const db = await getDb();
  if (!db) return [];
  
  const result = await db
    .select()
    .from(fairValueGaps)
    .where(and(eq(fairValueGaps.pair, pair), eq(fairValueGaps.timeframe, timeframe)))
    .orderBy(desc(fairValueGaps.timestamp))
    .limit(limit);
  
  return result;
}

export async function addBreakOfStructure(data: InsertBreakOfStructure) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(breakOfStructure).values(data);
  return result;
}

export async function getBreakOfStructureByPair(pair: string, timeframe: string, limit: number = 50) {
  const db = await getDb();
  if (!db) return [];
  
  const result = await db
    .select()
    .from(breakOfStructure)
    .where(and(eq(breakOfStructure.pair, pair), eq(breakOfStructure.timeframe, timeframe)))
    .orderBy(desc(breakOfStructure.timestamp))
    .limit(limit);
  
  return result;
}

export async function addTradingSignal(data: InsertTradingSignal) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(tradingSignals).values(data);
  return result;
}

export async function getTradingSignalsByUser(userId: number, limit: number = 100) {
  const db = await getDb();
  if (!db) return [];
  
  const result = await db
    .select()
    .from(tradingSignals)
    .where(eq(tradingSignals.userId, userId))
    .orderBy(desc(tradingSignals.timestamp))
    .limit(limit);
  
  return result;
}

export async function getTradingSignalsByPair(pair: string, limit: number = 50) {
  const db = await getDb();
  if (!db) return [];
  
  const result = await db
    .select()
    .from(tradingSignals)
    .where(eq(tradingSignals.pair, pair))
    .orderBy(desc(tradingSignals.timestamp))
    .limit(limit);
  
  return result;
}

export async function updateTradingSignal(id: number, updates: Partial<TradingSignal>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db
    .update(tradingSignals)
    .set(updates)
    .where(eq(tradingSignals.id, id));
  
  return result;
}

export async function addBacktestResult(data: InsertBacktestResult) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(backtestResults).values(data);
  return result;
}

export async function getBacktestResultsByUser(userId: number, limit: number = 50) {
  const db = await getDb();
  if (!db) return [];
  
  const result = await db
    .select()
    .from(backtestResults)
    .where(eq(backtestResults.userId, userId))
    .orderBy(desc(backtestResults.createdAt))
    .limit(limit);
  
  return result;
}

export async function addMonitoredPair(data: InsertMonitoredPair) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(monitoredPairs).values(data);
  return result;
}

export async function getMonitoredPairsByUser(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  const result = await db
    .select()
    .from(monitoredPairs)
    .where(and(eq(monitoredPairs.userId, userId), eq(monitoredPairs.enabled, 1)));
  
  return result;
}

export async function addPriceHistory(data: InsertPriceHistory) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(priceHistory).values(data);
  return result;
}

export async function getPriceHistory(pair: string, timeframe: string, limit: number = 500) {
  const db = await getDb();
  if (!db) return [];
  
  const result = await db
    .select()
    .from(priceHistory)
    .where(and(eq(priceHistory.pair, pair), eq(priceHistory.timeframe, timeframe)))
    .orderBy(desc(priceHistory.timestamp))
    .limit(limit);
  
  return result.reverse(); // Return in ascending order for analysis
}

export async function getAlertSettings(userId: number) {
  const db = await getDb();
  if (!db) return null;
  
  const result = await db
    .select()
    .from(alertSettings)
    .where(eq(alertSettings.userId, userId))
    .limit(1);
  
  return result.length > 0 ? result[0] : null;
}

export async function upsertAlertSettings(data: InsertAlertSettings) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const existing = await getAlertSettings(data.userId!);
  
  if (existing) {
    const result = await db
      .update(alertSettings)
      .set(data)
      .where(eq(alertSettings.userId, data.userId!));
    return result;
  } else {
    const result = await db.insert(alertSettings).values(data);
    return result;
  }
}
