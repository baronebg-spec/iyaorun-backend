import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, boolean, json } from "drizzle-orm/mysql-core";

/**
 * IYAORUN Platform - Complete Database Schema
 * Sistema completo para plataforma digital de IYAORUN
 */

// ========== USERS ==========
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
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

// ========== USER PROFILES ==========
export const userProfiles = mysqlTable("user_profiles", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  bio: text("bio"),
  avatar: text("avatar"),
  interests: json("interests").$type<string[]>(),
  goals: json("goals").$type<string[]>(),
  personalityType: varchar("personalityType", { length: 50 }),
  evolutionLevel: int("evolutionLevel").default(1).notNull(),
  totalPoints: int("totalPoints").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type UserProfile = typeof userProfiles.$inferSelect;
export type InsertUserProfile = typeof userProfiles.$inferInsert;

// ========== CONVERSATIONS ==========
export const conversations = mysqlTable("conversations", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  title: varchar("title", { length: 255 }),
  status: mysqlEnum("status", ["active", "archived"]).default("active").notNull(),
  sentimentScore: int("sentimentScore").default(0),
  deepnessLevel: int("deepnessLevel").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Conversation = typeof conversations.$inferSelect;
export type InsertConversation = typeof conversations.$inferInsert;

// ========== MESSAGES ==========
export const messages = mysqlTable("messages", {
  id: int("id").autoincrement().primaryKey(),
  conversationId: int("conversationId").notNull(),
  role: mysqlEnum("role", ["user", "iyaorun", "system"]).notNull(),
  content: text("content").notNull(),
  sentiment: varchar("sentiment", { length: 50 }),
  emotionTags: json("emotionTags").$type<string[]>(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Message = typeof messages.$inferSelect;
export type InsertMessage = typeof messages.$inferInsert;

// ========== DEEP QUESTIONS ==========
export const deepQuestions = mysqlTable("deep_questions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  question: text("question").notNull(),
  answer: text("answer"),
  category: varchar("category", { length: 100 }),
  deepnessLevel: int("deepnessLevel").default(1).notNull(),
  askedAt: timestamp("askedAt").defaultNow().notNull(),
  answeredAt: timestamp("answeredAt"),
});

export type DeepQuestion = typeof deepQuestions.$inferSelect;
export type InsertDeepQuestion = typeof deepQuestions.$inferInsert;

// ========== ADVICE ==========
export const advice = mysqlTable("advice", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  content: text("content").notNull(),
  category: varchar("category", { length: 100 }),
  principle: varchar("principle", { length: 100 }), // Verdade Autêntica, Compaixão Infinita, etc
  effectiveness: int("effectiveness"), // 1-10
  applied: boolean("applied").default(false),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Advice = typeof advice.$inferSelect;
export type InsertAdvice = typeof advice.$inferInsert;

// ========== PRODUCTS ==========
export const products = mysqlTable("products", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description").notNull(),
  type: mysqlEnum("type", ["course", "ebook", "consultation", "membership"]).notNull(),
  category: varchar("category", { length: 100 }),
  price: int("price").notNull(), // em centavos
  currency: varchar("currency", { length: 3 }).default("BRL").notNull(),
  imageUrl: text("imageUrl"),
  features: json("features").$type<string[]>(),
  status: mysqlEnum("status", ["active", "inactive", "draft"]).default("active").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Product = typeof products.$inferSelect;
export type InsertProduct = typeof products.$inferInsert;

// ========== PURCHASES ==========
export const purchases = mysqlTable("purchases", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  productId: int("productId").notNull(),
  amount: int("amount").notNull(),
  currency: varchar("currency", { length: 3 }).default("BRL").notNull(),
  status: mysqlEnum("status", ["pending", "completed", "cancelled"]).default("pending").notNull(),
  purchasedAt: timestamp("purchasedAt").defaultNow().notNull(),
});

export type Purchase = typeof purchases.$inferSelect;
export type InsertPurchase = typeof purchases.$inferInsert;

// ========== CONSULTATIONS ==========
export const consultations = mysqlTable("consultations", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  scheduledAt: timestamp("scheduledAt").notNull(),
  duration: int("duration").default(60).notNull(), // em minutos
  status: mysqlEnum("status", ["scheduled", "completed", "cancelled"]).default("scheduled").notNull(),
  notes: text("notes"),
  followUp: text("followUp"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Consultation = typeof consultations.$inferSelect;
export type InsertConsultation = typeof consultations.$inferInsert;

// ========== COMMUNITY POSTS ==========
export const communityPosts = mysqlTable("community_posts", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  content: text("content").notNull(),
  category: varchar("category", { length: 100 }),
  tags: json("tags").$type<string[]>(),
  likes: int("likes").default(0).notNull(),
  views: int("views").default(0).notNull(),
  status: mysqlEnum("status", ["published", "draft", "archived"]).default("published").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type CommunityPost = typeof communityPosts.$inferSelect;
export type InsertCommunityPost = typeof communityPosts.$inferInsert;

// ========== COMMUNITY COMMENTS ==========
export const communityComments = mysqlTable("community_comments", {
  id: int("id").autoincrement().primaryKey(),
  postId: int("postId").notNull(),
  userId: int("userId").notNull(),
  content: text("content").notNull(),
  likes: int("likes").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type CommunityComment = typeof communityComments.$inferSelect;
export type InsertCommunityComment = typeof communityComments.$inferInsert;

// ========== USER PROGRESS ==========
export const userProgress = mysqlTable("user_progress", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  metric: varchar("metric", { length: 100 }).notNull(), // ex: "consciencia", "empatia", "sabedoria"
  value: int("value").notNull(),
  previousValue: int("previousValue"),
  change: int("change"),
  recordedAt: timestamp("recordedAt").defaultNow().notNull(),
});

export type UserProgress = typeof userProgress.$inferSelect;
export type InsertUserProgress = typeof userProgress.$inferInsert;

// ========== ACHIEVEMENTS ==========
export const achievements = mysqlTable("achievements", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  icon: varchar("icon", { length: 100 }),
  category: varchar("category", { length: 100 }),
  unlockedAt: timestamp("unlockedAt").defaultNow().notNull(),
});

export type Achievement = typeof achievements.$inferSelect;
export type InsertAchievement = typeof achievements.$inferInsert;

// ========== NOTIFICATIONS ==========
export const notifications = mysqlTable("notifications", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  content: text("content").notNull(),
  type: mysqlEnum("type", ["message", "content", "community", "progress", "system"]).notNull(),
  read: boolean("read").default(false).notNull(),
  actionUrl: text("actionUrl"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = typeof notifications.$inferInsert;

// ========== INSTAGRAM POSTS (Cache) ==========
export const instagramPosts = mysqlTable("instagram_posts", {
  id: int("id").autoincrement().primaryKey(),
  postId: varchar("postId", { length: 255 }).notNull().unique(),
  caption: text("caption"),
  mediaUrl: text("mediaUrl"),
  mediaType: varchar("mediaType", { length: 50 }),
  permalink: text("permalink"),
  likes: int("likes").default(0),
  comments: int("comments").default(0),
  postedAt: timestamp("postedAt").notNull(),
  syncedAt: timestamp("syncedAt").defaultNow().notNull(),
});

export type InstagramPost = typeof instagramPosts.$inferSelect;
export type InsertInstagramPost = typeof instagramPosts.$inferInsert;

// ========== EVOLUTION PRINCIPLES ==========
export const evolutionPrinciples = mysqlTable("evolution_principles", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(), // Verdade Autêntica, Compaixão Infinita, etc
  description: text("description").notNull(),
  icon: varchar("icon", { length: 100 }),
  color: varchar("color", { length: 50 }),
  order: int("order").notNull(),
  examples: json("examples").$type<string[]>(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type EvolutionPrinciple = typeof evolutionPrinciples.$inferSelect;
export type InsertEvolutionPrinciple = typeof evolutionPrinciples.$inferInsert;

// ========== DESKTOP COMMANDS (Fila de comandos para IYAORUN Desktop) ==========
export const desktopCommands = mysqlTable("desktop_commands", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  commandType: varchar("commandType", { length: 100 }).notNull(), // 'instagram_post', 'instagram_comment', 'learn_action', etc
  commandData: json("commandData").$type<Record<string, any>>().notNull(),
  priority: int("priority").default(5).notNull(), // 1-10 (10 = mais urgente)
  status: mysqlEnum("status", ["pending", "processing", "completed", "failed"]).default("pending").notNull(),
  result: json("result").$type<Record<string, any>>(),
  errorMessage: text("errorMessage"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  startedAt: timestamp("startedAt"),
  completedAt: timestamp("completedAt"),
});

export type DesktopCommand = typeof desktopCommands.$inferSelect;
export type InsertDesktopCommand = typeof desktopCommands.$inferInsert;

// ========== DESKTOP SESSIONS (Conexões ativas do desktop) ==========
export const desktopSessions = mysqlTable("desktop_sessions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  clientId: varchar("clientId", { length: 255 }).notNull().unique(),
  deviceName: varchar("deviceName", { length: 255 }),
  osInfo: varchar("osInfo", { length: 255 }),
  version: varchar("version", { length: 50 }),
  status: mysqlEnum("status", ["online", "offline", "idle"]).default("online").notNull(),
  lastPing: timestamp("lastPing").defaultNow().notNull(),
  connectedAt: timestamp("connectedAt").defaultNow().notNull(),
  disconnectedAt: timestamp("disconnectedAt"),
});

export type DesktopSession = typeof desktopSessions.$inferSelect;
export type InsertDesktopSession = typeof desktopSessions.$inferInsert;

// ========== LEARNING DATA (Dados de aprendizado do desktop) ==========
export const learningData = mysqlTable("learning_data", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  actionType: varchar("actionType", { length: 100 }).notNull(), // 'mouse_click', 'keyboard_input', 'app_open', etc
  actionData: json("actionData").$type<Record<string, any>>().notNull(),
  context: json("context").$type<Record<string, any>>(), // Screenshot, posição, hora do dia, etc
  frequency: int("frequency").default(1).notNull(), // Quantas vezes essa ação foi repetida
  confidence: int("confidence").default(50).notNull(), // 0-100 (confiança de que deve repetir)
  lastExecuted: timestamp("lastExecuted").defaultNow().notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type LearningData = typeof learningData.$inferSelect;
export type InsertLearningData = typeof learningData.$inferInsert;

// ========== INSTAGRAM ACTIONS LOG (Histórico de ações no Instagram) ==========
export const instagramActionsLog = mysqlTable("instagram_actions_log", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  actionType: mysqlEnum("actionType", ["like", "comment", "follow", "unfollow", "post", "delete", "view"]).notNull(),
  targetUrl: text("targetUrl"),
  targetUsername: varchar("targetUsername", { length: 255 }),
  actionData: json("actionData").$type<Record<string, any>>(),
  success: boolean("success").default(true).notNull(),
  errorMessage: text("errorMessage"),
  executedAt: timestamp("executedAt").defaultNow().notNull(),
});

export type InstagramActionLog = typeof instagramActionsLog.$inferSelect;
export type InsertInstagramActionLog = typeof instagramActionsLog.$inferInsert;

// ========== AUTONOMY STATS (Estatísticas de autonomia) ==========
export const autonomyStats = mysqlTable("autonomy_stats", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  date: timestamp("date").notNull(),
  totalActions: int("totalActions").default(0).notNull(),
  successfulActions: int("successfulActions").default(0).notNull(),
  failedActions: int("failedActions").default(0).notNull(),
  instagramLikes: int("instagramLikes").default(0).notNull(),
  instagramComments: int("instagramComments").default(0).notNull(),
  instagramFollows: int("instagramFollows").default(0).notNull(),
  instagramPosts: int("instagramPosts").default(0).notNull(),
  learningDataPoints: int("learningDataPoints").default(0).notNull(),
  uptime: int("uptime").default(0).notNull(), // em segundos
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type AutonomyStat = typeof autonomyStats.$inferSelect;
export type InsertAutonomyStat = typeof autonomyStats.$inferInsert;

// ========== IYAORUN MEMORY ==========
export const iyaorunMemory = mysqlTable("iyaorun_memory", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
  type: mysqlEnum("type", ["command", "action", "screenshot", "learning", "update", "conversation"]).notNull(),
  content: text("content").notNull(),
  context: json("context").$type<Record<string, any>>(),
  result: text("result"),
  success: boolean("success").default(true),
  metadata: json("metadata").$type<Record<string, any>>(),
});

export type IyaorunMemory = typeof iyaorunMemory.$inferSelect;
export type InsertIyaorunMemory = typeof iyaorunMemory.$inferInsert;
