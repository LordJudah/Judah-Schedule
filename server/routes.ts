import type { Express, Request, Response } from "express";
import type { Server } from "http";
import session from "express-session";
import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { google } from "googleapis";
import { storage } from "./storage";
import { type User as AppUser, insertContentSchema } from "@shared/schema";
import { z } from "zod";

// Environment variables
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || "";
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET || "";
const GOOGLE_SHEETS_ID = process.env.GOOGLE_SHEETS_ID || "";
const GOOGLE_DRIVE_FOLDER_ID = process.env.GOOGLE_DRIVE_FOLDER_ID || "";
const N8N_PUBLISH_WEBHOOK = process.env.N8N_PUBLISH_WEBHOOK || "";
const SESSION_SECRET = process.env.SESSION_SECRET || "lord-judah-secret-key-change-in-production";
const CALLBACK_URL = process.env.NODE_ENV === "production" 
  ? process.env.REPLIT_DEV_DOMAIN 
    ? `https://${process.env.REPLIT_DEV_DOMAIN}/auth/google/callback`
    : "/auth/google/callback"
  : "http://localhost:5000/auth/google/callback";

// Extend Express Request type
declare global {
  namespace Express {
    interface User extends AppUser {}
  }
}

// Configure Passport (only if credentials are available)
if (GOOGLE_CLIENT_ID && GOOGLE_CLIENT_SECRET) {
  passport.use(
    new GoogleStrategy(
      {
        clientID: GOOGLE_CLIENT_ID,
        clientSecret: GOOGLE_CLIENT_SECRET,
        callbackURL: CALLBACK_URL,
        scope: [
          "profile",
          "email",
          "https://www.googleapis.com/auth/spreadsheets",
          "https://www.googleapis.com/auth/drive.file",
        ],
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          const user: AppUser = {
            id: profile.id,
            email: profile.emails?.[0]?.value || "",
            name: profile.displayName,
            picture: profile.photos?.[0]?.value,
            accessToken,
            refreshToken,
          };
          await storage.setUser(user);
          return done(null, user);
        } catch (error) {
          return done(error as Error);
        }
      }
    )
  );
}

passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id: string, done) => {
  try {
    const user = await storage.getUser(id);
    done(null, user);
  } catch (error) {
    done(error);
  }
});

// Helper to get authenticated Google Sheets client
function getSheetsClient(accessToken: string) {
  const oauth2Client = new google.auth.OAuth2();
  oauth2Client.setCredentials({ access_token: accessToken });
  return google.sheets({ version: "v4", auth: oauth2Client });
}

// Helper to get authenticated Google Drive client
function getDriveClient(accessToken: string) {
  const oauth2Client = new google.auth.OAuth2();
  oauth2Client.setCredentials({ access_token: accessToken });
  return google.drive({ version: "v3", auth: oauth2Client });
}

// Middleware to check authentication
function isAuthenticated(req: Request, res: Response, next: Function) {
  if (req.isAuthenticated()) {
    return next();
  }
  res.status(401).json({ authenticated: false, message: "Not authenticated" });
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Session configuration
  app.use(
    session({
      secret: SESSION_SECRET,
      resave: false,
      saveUninitialized: false,
      cookie: {
        secure: process.env.NODE_ENV === "production",
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000, // 24 hours
      },
    })
  );

  app.use(passport.initialize());
  app.use(passport.session());

  // Auth routes
  app.get("/auth/google", passport.authenticate("google"));

  app.get(
    "/auth/google/callback",
    passport.authenticate("google", { failureRedirect: "/auth" }),
    (req, res) => {
      res.redirect("/");
    }
  );

  app.get("/auth/status", (req, res) => {
    if (req.isAuthenticated() && req.user) {
      res.json({
        authenticated: true,
        user: {
          id: req.user.id,
          email: req.user.email,
          name: req.user.name,
          picture: req.user.picture,
        },
      });
    } else {
      res.json({ authenticated: false });
    }
  });

  app.post("/auth/logout", (req, res) => {
    req.logout(() => {
      res.json({ success: true });
    });
  });

  // Content API routes
  app.get("/api/content", isAuthenticated, async (req, res) => {
    try {
      const sheets = getSheetsClient(req.user!.accessToken);
      const response = await sheets.spreadsheets.values.get({
        spreadsheetId: GOOGLE_SHEETS_ID,
        range: "Content!A2:K", // Headers in row 1, data starts at row 2
      });

      const rows = response.data.values || [];
      const content = rows.map((row, index) => ({
        queueId: row[0] || `${index + 1}`,
        prompt: row[1] || "",
        scheduledDateTime: row[2] || "",
        platform: row[3] || "multi",
        priority: row[4] || "normal",
        tags: row[5] || "",
        attachedFileUrls: row[6] ? JSON.parse(row[6]) : [],
        contentType: row[7] || "standard",
        customInstructions: row[8] || "",
        status: row[9] || "pending",
      }));

      res.json(content);
    } catch (error: any) {
      console.error("Error fetching content:", error);
      res.status(500).json({ message: "Failed to fetch content", error: error.message });
    }
  });

  app.post("/api/content", isAuthenticated, async (req, res) => {
    try {
      const validated = insertContentSchema.parse(req.body);
      const sheets = getSheetsClient(req.user!.accessToken);

      // Generate new queue ID
      const queueId = `Q${Date.now()}`;
      
      const row = [
        queueId,
        validated.prompt,
        validated.scheduledDateTime,
        validated.platform,
        validated.priority,
        validated.tags,
        JSON.stringify(validated.attachedFileUrls),
        validated.contentType,
        validated.customInstructions || "",
        "pending",
      ];

      await sheets.spreadsheets.values.append({
        spreadsheetId: GOOGLE_SHEETS_ID,
        range: "Content!A:K",
        valueInputOption: "RAW",
        requestBody: {
          values: [row],
        },
      });

      res.json({
        queueId,
        ...validated,
        status: "pending",
      });
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Validation error", errors: error.errors });
      } else {
        console.error("Error adding content:", error);
        res.status(500).json({ message: "Failed to add content", error: error.message });
      }
    }
  });

  app.put("/api/content/:queueId", isAuthenticated, async (req, res) => {
    try {
      const { queueId } = req.params;
      const updates = req.body;
      const sheets = getSheetsClient(req.user!.accessToken);

      // Find the row with this queueId
      const response = await sheets.spreadsheets.values.get({
        spreadsheetId: GOOGLE_SHEETS_ID,
        range: "Content!A2:K",
      });

      const rows = response.data.values || [];
      const rowIndex = rows.findIndex((row) => row[0] === queueId);

      if (rowIndex === -1) {
        return res.status(404).json({ message: "Content not found" });
      }

      const actualRowNumber = rowIndex + 2; // +2 because: 1 for header, 1 for 0-based index
      const existingRow = rows[rowIndex];

      // Update fields
      const updatedRow = [
        queueId,
        updates.prompt ?? existingRow[1],
        updates.scheduledDateTime ?? existingRow[2],
        updates.platform ?? existingRow[3],
        updates.priority ?? existingRow[4],
        updates.tags ?? existingRow[5],
        updates.attachedFileUrls ? JSON.stringify(updates.attachedFileUrls) : existingRow[6],
        updates.contentType ?? existingRow[7],
        updates.customInstructions ?? existingRow[8],
        updates.status ?? existingRow[9],
      ];

      await sheets.spreadsheets.values.update({
        spreadsheetId: GOOGLE_SHEETS_ID,
        range: `Content!A${actualRowNumber}:K${actualRowNumber}`,
        valueInputOption: "RAW",
        requestBody: {
          values: [updatedRow],
        },
      });

      res.json({ success: true, queueId });
    } catch (error: any) {
      console.error("Error updating content:", error);
      res.status(500).json({ message: "Failed to update content", error: error.message });
    }
  });

  app.delete("/api/content/:queueId", isAuthenticated, async (req, res) => {
    try {
      const { queueId } = req.params;
      const sheets = getSheetsClient(req.user!.accessToken);

      // Find the row with this queueId
      const response = await sheets.spreadsheets.values.get({
        spreadsheetId: GOOGLE_SHEETS_ID,
        range: "Content!A2:K",
      });

      const rows = response.data.values || [];
      const rowIndex = rows.findIndex((row) => row[0] === queueId);

      if (rowIndex === -1) {
        return res.status(404).json({ message: "Content not found" });
      }

      const actualRowNumber = rowIndex + 2;

      // Delete the row by clearing and shifting
      await sheets.spreadsheets.batchUpdate({
        spreadsheetId: GOOGLE_SHEETS_ID,
        requestBody: {
          requests: [
            {
              deleteDimension: {
                range: {
                  sheetId: 0, // Assuming first sheet
                  dimension: "ROWS",
                  startIndex: actualRowNumber - 1,
                  endIndex: actualRowNumber,
                },
              },
            },
          ],
        },
      });

      res.json({ success: true, queueId });
    } catch (error: any) {
      console.error("Error deleting content:", error);
      res.status(500).json({ message: "Failed to delete content", error: error.message });
    }
  });

  app.post("/api/content/:queueId/publish", isAuthenticated, async (req, res) => {
    try {
      const { queueId } = req.params;
      
      // Get content details from Sheets
      const sheets = getSheetsClient(req.user!.accessToken);
      const response = await sheets.spreadsheets.values.get({
        spreadsheetId: GOOGLE_SHEETS_ID,
        range: "Content!A2:K",
      });

      const rows = response.data.values || [];
      const row = rows.find((r) => r[0] === queueId);

      if (!row) {
        return res.status(404).json({ message: "Content not found" });
      }

      const content = {
        queueId: row[0],
        prompt: row[1],
        scheduledDateTime: row[2],
        platform: row[3],
        priority: row[4],
        tags: row[5],
        attachedFileUrls: row[6] ? JSON.parse(row[6]) : [],
        contentType: row[7],
        customInstructions: row[8],
        status: row[9],
      };

      // Trigger n8n webhook
      if (N8N_PUBLISH_WEBHOOK) {
        await fetch(N8N_PUBLISH_WEBHOOK, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(content),
        });
      }

      // Update status to processing
      const rowIndex = rows.findIndex((r) => r[0] === queueId);
      const actualRowNumber = rowIndex + 2;
      row[9] = "processing";

      await sheets.spreadsheets.values.update({
        spreadsheetId: GOOGLE_SHEETS_ID,
        range: `Content!A${actualRowNumber}:K${actualRowNumber}`,
        valueInputOption: "RAW",
        requestBody: {
          values: [row],
        },
      });

      res.json({ success: true, message: "Publishing triggered", queueId });
    } catch (error: any) {
      console.error("Error publishing content:", error);
      res.status(500).json({ message: "Failed to publish content", error: error.message });
    }
  });

  app.post("/api/files/upload", isAuthenticated, async (req, res) => {
    try {
      if (!req.body || !req.rawBody) {
        return res.status(400).json({ message: "No file provided" });
      }

      // Since we're using raw body, we need to handle file uploads differently
      // For now, return a placeholder - in production, parse multipart/form-data
      const drive = getDriveClient(req.user!.accessToken);

      // This is a simplified version - you'd need to use multer or similar for real file handling
      const fileMetadata = {
        name: `upload_${Date.now()}.jpg`,
        parents: GOOGLE_DRIVE_FOLDER_ID ? [GOOGLE_DRIVE_FOLDER_ID] : undefined,
      };

      // Placeholder response
      res.json({
        url: `https://drive.google.com/file/d/${Date.now()}/view`,
        message: "File upload endpoint ready - configure multer for production",
      });
    } catch (error: any) {
      console.error("Error uploading file:", error);
      res.status(500).json({ message: "Failed to upload file", error: error.message });
    }
  });

  return httpServer;
}
