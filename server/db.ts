import { eq, desc, and, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser,
  users,
  userProfiles,
  conversations,
  messages,
  deepQuestions,
  advice,
  products,
  purchases,
  consultations,
  communityPosts,
  communityComments,
  userProgress,
  achievements,
  notifications,
  instagramPosts,
  evolutionPrinciples,
  type UserProfile,
  type Conversation,
  type Message,
  type DeepQuestion,
  type Advice,
  type Product,
  type Consultation,
  type CommunityPost,
  type CommunityComment,
  type UserProgress,
  type Achievement,
  type Notification,
  type InstagramPost,
  type EvolutionPrinciple,
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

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

// ========== USER FUNCTIONS ==========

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

export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ========== USER PROFILE FUNCTIONS ==========

export async function getUserProfile(userId: number): Promise<UserProfile | undefined> {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(userProfiles).where(eq(userProfiles.userId, userId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createOrUpdateUserProfile(userId: number, data: Partial<UserProfile>): Promise<UserProfile> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const existing = await getUserProfile(userId);

  if (existing) {
    await db.update(userProfiles).set(data).where(eq(userProfiles.userId, userId));
    const updated = await getUserProfile(userId);
    if (!updated) throw new Error("Failed to update profile");
    return updated;
  } else {
    await db.insert(userProfiles).values({ userId, ...data });
    const created = await getUserProfile(userId);
    if (!created) throw new Error("Failed to create profile");
    return created;
  }
}

// ========== CONVERSATION FUNCTIONS ==========

export async function getUserConversations(userId: number): Promise<Conversation[]> {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(conversations).where(eq(conversations.userId, userId)).orderBy(desc(conversations.updatedAt));
}

export async function getConversation(id: number): Promise<Conversation | undefined> {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(conversations).where(eq(conversations.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createConversation(userId: number, title?: string): Promise<Conversation> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(conversations).values({ userId, title });
  
  const result = await db.select().from(conversations).where(eq(conversations.userId, userId)).orderBy(desc(conversations.id)).limit(1);
  if (result.length === 0) throw new Error("Failed to create conversation");
  return result[0];
}

// ========== MESSAGE FUNCTIONS ==========

export async function getConversationMessages(conversationId: number): Promise<Message[]> {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(messages).where(eq(messages.conversationId, conversationId)).orderBy(messages.createdAt);
}

export async function createMessage(conversationId: number, role: "user" | "iyaorun" | "system", content: string, sentiment?: string, emotionTags?: string[]): Promise<Message> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(messages).values({ conversationId, role, content, sentiment, emotionTags });
  
  const result = await db.select().from(messages).where(eq(messages.conversationId, conversationId)).orderBy(desc(messages.id)).limit(1);
  if (result.length === 0) throw new Error("Failed to create message");
  return result[0];
}

// ========== DEEP QUESTIONS FUNCTIONS ==========

export async function getUserDeepQuestions(userId: number): Promise<DeepQuestion[]> {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(deepQuestions).where(eq(deepQuestions.userId, userId)).orderBy(desc(deepQuestions.askedAt));
}

export async function createDeepQuestion(userId: number, question: string, category?: string, deepnessLevel: number = 1): Promise<DeepQuestion> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(deepQuestions).values({ userId, question, category, deepnessLevel });
  
  const result = await db.select().from(deepQuestions).where(eq(deepQuestions.userId, userId)).orderBy(desc(deepQuestions.id)).limit(1);
  if (result.length === 0) throw new Error("Failed to create deep question");
  return result[0];
}

export async function answerDeepQuestion(id: number, answer: string): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(deepQuestions).set({ answer, answeredAt: new Date() }).where(eq(deepQuestions.id, id));
}

// ========== ADVICE FUNCTIONS ==========

export async function getUserAdvice(userId: number): Promise<Advice[]> {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(advice).where(eq(advice.userId, userId)).orderBy(desc(advice.createdAt));
}

export async function createAdvice(userId: number, title: string, content: string, category?: string, principle?: string): Promise<Advice> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(advice).values({ userId, title, content, category, principle });
  
  const result = await db.select().from(advice).where(eq(advice.userId, userId)).orderBy(desc(advice.id)).limit(1);
  if (result.length === 0) throw new Error("Failed to create advice");
  return result[0];
}

// ========== PRODUCT FUNCTIONS ==========

export async function getProducts(status: "active" | "inactive" | "draft" = "active"): Promise<Product[]> {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(products).where(eq(products.status, status)).orderBy(products.createdAt);
}

export async function getProduct(id: number): Promise<Product | undefined> {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(products).where(eq(products.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ========== CONSULTATION FUNCTIONS ==========

export async function getUserConsultations(userId: number): Promise<Consultation[]> {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(consultations).where(eq(consultations.userId, userId)).orderBy(desc(consultations.scheduledAt));
}

export async function createConsultation(userId: number, title: string, scheduledAt: Date, description?: string): Promise<Consultation> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(consultations).values({ userId, title, scheduledAt, description });
  
  const result = await db.select().from(consultations).where(eq(consultations.userId, userId)).orderBy(desc(consultations.id)).limit(1);
  if (result.length === 0) throw new Error("Failed to create consultation");
  return result[0];
}

// ========== COMMUNITY FUNCTIONS ==========

export async function getCommunityPosts(limit: number = 20): Promise<CommunityPost[]> {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(communityPosts).where(eq(communityPosts.status, "published")).orderBy(desc(communityPosts.createdAt)).limit(limit);
}

export async function getCommunityPost(id: number): Promise<CommunityPost | undefined> {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(communityPosts).where(eq(communityPosts.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getPostComments(postId: number): Promise<CommunityComment[]> {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(communityComments).where(eq(communityComments.postId, postId)).orderBy(communityComments.createdAt);
}

export async function createCommunityPost(userId: number, title: string, content: string, category?: string, tags?: string[]): Promise<CommunityPost> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(communityPosts).values({ userId, title, content, category, tags });
  
  const result = await db.select().from(communityPosts).where(eq(communityPosts.userId, userId)).orderBy(desc(communityPosts.id)).limit(1);
  if (result.length === 0) throw new Error("Failed to create post");
  return result[0];
}

export async function createComment(postId: number, userId: number, content: string): Promise<CommunityComment> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(communityComments).values({ postId, userId, content });
  
  const result = await db.select().from(communityComments).where(eq(communityComments.postId, postId)).orderBy(desc(communityComments.id)).limit(1);
  if (result.length === 0) throw new Error("Failed to create comment");
  return result[0];
}

// ========== PROGRESS FUNCTIONS ==========

export async function getUserProgressHistory(userId: number, metric?: string): Promise<UserProgress[]> {
  const db = await getDb();
  if (!db) return [];

  if (metric) {
    return await db.select().from(userProgress).where(and(eq(userProgress.userId, userId), eq(userProgress.metric, metric))).orderBy(userProgress.recordedAt);
  }

  return await db.select().from(userProgress).where(eq(userProgress.userId, userId)).orderBy(userProgress.recordedAt);
}

export async function recordProgress(userId: number, metric: string, value: number): Promise<UserProgress> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Get previous value
  const previous = await db.select().from(userProgress).where(and(eq(userProgress.userId, userId), eq(userProgress.metric, metric))).orderBy(desc(userProgress.recordedAt)).limit(1);
  
  const previousValue = previous.length > 0 ? previous[0].value : 0;
  const change = value - previousValue;

  await db.insert(userProgress).values({ userId, metric, value, previousValue, change });
  
  const result = await db.select().from(userProgress).where(eq(userProgress.userId, userId)).orderBy(desc(userProgress.id)).limit(1);
  if (result.length === 0) throw new Error("Failed to record progress");
  return result[0];
}

// ========== ACHIEVEMENT FUNCTIONS ==========

export async function getUserAchievements(userId: number): Promise<Achievement[]> {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(achievements).where(eq(achievements.userId, userId)).orderBy(desc(achievements.unlockedAt));
}

export async function unlockAchievement(userId: number, title: string, description?: string, icon?: string, category?: string): Promise<Achievement> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(achievements).values({ userId, title, description, icon, category });
  
  const result = await db.select().from(achievements).where(eq(achievements.userId, userId)).orderBy(desc(achievements.id)).limit(1);
  if (result.length === 0) throw new Error("Failed to unlock achievement");
  return result[0];
}

// ========== NOTIFICATION FUNCTIONS ==========

export async function getUserNotifications(userId: number, unreadOnly: boolean = false): Promise<Notification[]> {
  const db = await getDb();
  if (!db) return [];

  if (unreadOnly) {
    return await db.select().from(notifications).where(and(eq(notifications.userId, userId), eq(notifications.read, false))).orderBy(desc(notifications.createdAt));
  }

  return await db.select().from(notifications).where(eq(notifications.userId, userId)).orderBy(desc(notifications.createdAt));
}

export async function createNotification(userId: number, title: string, content: string, type: "message" | "content" | "community" | "progress" | "system", actionUrl?: string): Promise<Notification> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(notifications).values({ userId, title, content, type, actionUrl });
  
  const result = await db.select().from(notifications).where(eq(notifications.userId, userId)).orderBy(desc(notifications.id)).limit(1);
  if (result.length === 0) throw new Error("Failed to create notification");
  return result[0];
}

export async function markNotificationAsRead(id: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(notifications).set({ read: true }).where(eq(notifications.id, id));
}

// ========== EVOLUTION PRINCIPLES FUNCTIONS ==========

export async function getEvolutionPrinciples(): Promise<EvolutionPrinciple[]> {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(evolutionPrinciples).orderBy(evolutionPrinciples.order);
}

// ========== INSTAGRAM FUNCTIONS ==========

export async function getInstagramPosts(limit: number = 6): Promise<InstagramPost[]> {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(instagramPosts).orderBy(desc(instagramPosts.postedAt)).limit(limit);
}

// ========== DESKTOP BACKUP / SYNC ==========

export async function saveDesktopBackup(userId: number, deviceId: string, data: string) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');
  
  // Criar tabela se não existir (temporário - deveria estar no schema)
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS desktop_backups (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      device_id VARCHAR(255) NOT NULL,
      data LONGTEXT NOT NULL,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_user_device (user_id, device_id)
    )
  `);
  
  await db.execute(sql`
    INSERT INTO desktop_backups (user_id, device_id, data)
    VALUES (${userId}, ${deviceId}, ${data})
  `);
  
  return { success: true };
}

export async function getLatestDesktopBackup(userId: number, deviceId: string) {
  const db = await getDb();
  if (!db) return null;
  
  const result: any = await db.execute(sql`
    SELECT * FROM desktop_backups 
    WHERE user_id = ${userId} AND device_id = ${deviceId}
    ORDER BY timestamp DESC 
    LIMIT 1
  `);
  
  const rows = result[0] || [];
  return rows[0] || null;
}

export async function syncDesktopData(userId: number, deviceId: string, data: string, lastSyncTimestamp: string) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');
  
  return await db.execute(sql`
    INSERT INTO desktop_backups (user_id, device_id, data, timestamp)
    VALUES (${userId}, ${deviceId}, ${data}, NOW())
  `);
}

export async function getSyncStatus(userId: number, deviceId: string) {
  const db = await getDb();
  if (!db) return { synced: false, lastSync: null };
  
  const result: any = await db.execute(sql`
    SELECT timestamp FROM desktop_backups 
    WHERE user_id = ${userId} AND device_id = ${deviceId}
    ORDER BY timestamp DESC 
    LIMIT 1
  `);
  
  const rows = result[0] || [];
  if (rows[0]) {
    return {
      synced: true,
      lastSync: rows[0].timestamp,
      deviceId: deviceId
    };
  }
  
  return { synced: false, lastSync: null };
}
