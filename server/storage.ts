import { users, otpCodes, questions, interviewSessions, sessionAnswers, feedback, type User, type InsertUser, type OtpCode, type InsertOtp, type Question, type InsertQuestion, type InterviewSession, type InsertSession, type SessionAnswer, type InsertAnswer, type Feedback, type InsertFeedback } from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, gte } from "drizzle-orm";
import session from "express-session";
import connectPg from "connect-pg-simple";
import { pool } from "./db";

const PostgresSessionStore = connectPg(session);

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User>;
  
  createOtp(otp: InsertOtp): Promise<OtpCode>;
  getValidOtp(email: string, code: string): Promise<OtpCode | undefined>;
  deleteOtp(id: string): Promise<void>;
  
  getAllQuestions(): Promise<Question[]>;
  getQuestionsByCategory(category: string): Promise<Question[]>;
  createQuestion(question: InsertQuestion): Promise<Question>;
  
  createSession(session: InsertSession): Promise<InterviewSession>;
  getSession(id: string): Promise<InterviewSession | undefined>;
  getUserSessions(userId: string): Promise<InterviewSession[]>;
  updateSession(id: string, updates: Partial<InterviewSession>): Promise<InterviewSession>;
  
  createAnswer(answer: InsertAnswer): Promise<SessionAnswer>;
  getSessionAnswers(sessionId: string): Promise<SessionAnswer[]>;
  
  createFeedback(feedback: InsertFeedback): Promise<Feedback>;
  getSessionFeedback(sessionId: string): Promise<Feedback[]>;
  
  sessionStore: session.SessionStore;
}

export class DatabaseStorage implements IStorage {
  sessionStore: session.SessionStore;

  constructor() {
    this.sessionStore = new PostgresSessionStore({ 
      pool, 
      createTableIfMissing: true 
    });
  }

  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User> {
    const [user] = await db
      .update(users)
      .set(updates)
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async createOtp(insertOtp: InsertOtp): Promise<OtpCode> {
    const [otp] = await db
      .insert(otpCodes)
      .values(insertOtp)
      .returning();
    return otp;
  }

  async getValidOtp(email: string, code: string): Promise<OtpCode | undefined> {
    const [otp] = await db
      .select()
      .from(otpCodes)
      .where(
        and(
          eq(otpCodes.email, email),
          eq(otpCodes.code, code),
          gte(otpCodes.expiresAt, new Date())
        )
      );
    return otp || undefined;
  }

  async deleteOtp(id: string): Promise<void> {
    await db.delete(otpCodes).where(eq(otpCodes.id, id));
  }

  async getAllQuestions(): Promise<Question[]> {
    return await db.select().from(questions);
  }

  async getQuestionsByCategory(category: string): Promise<Question[]> {
    return await db.select().from(questions).where(eq(questions.category, category));
  }

  async createQuestion(insertQuestion: InsertQuestion): Promise<Question> {
    const [question] = await db
      .insert(questions)
      .values(insertQuestion)
      .returning();
    return question;
  }

  async createSession(insertSession: InsertSession): Promise<InterviewSession> {
    const [session] = await db
      .insert(interviewSessions)
      .values(insertSession)
      .returning();
    return session;
  }

  async getSession(id: string): Promise<InterviewSession | undefined> {
    const [session] = await db
      .select()
      .from(interviewSessions)
      .where(eq(interviewSessions.id, id));
    return session || undefined;
  }

  async getUserSessions(userId: string): Promise<InterviewSession[]> {
    return await db
      .select()
      .from(interviewSessions)
      .where(eq(interviewSessions.userId, userId))
      .orderBy(desc(interviewSessions.startedAt));
  }

  async updateSession(id: string, updates: Partial<InterviewSession>): Promise<InterviewSession> {
    const [session] = await db
      .update(interviewSessions)
      .set(updates)
      .where(eq(interviewSessions.id, id))
      .returning();
    return session;
  }

  async createAnswer(insertAnswer: InsertAnswer): Promise<SessionAnswer> {
    const [answer] = await db
      .insert(sessionAnswers)
      .values(insertAnswer)
      .returning();
    return answer;
  }

  async getSessionAnswers(sessionId: string): Promise<SessionAnswer[]> {
    return await db
      .select()
      .from(sessionAnswers)
      .where(eq(sessionAnswers.sessionId, sessionId));
  }

  async createFeedback(insertFeedback: InsertFeedback): Promise<Feedback> {
    const [feedbackItem] = await db
      .insert(feedback)
      .values(insertFeedback)
      .returning();
    return feedbackItem;
  }

  async getSessionFeedback(sessionId: string): Promise<Feedback[]> {
    return await db
      .select()
      .from(feedback)
      .where(eq(feedback.sessionId, sessionId));
  }
}

export const storage = new DatabaseStorage();
