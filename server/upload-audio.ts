/**
 * Simple audio upload endpoint
 */
import { Router } from "express";
import { storagePut } from "./storage";
import multer from "multer";

const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 16 * 1024 * 1024 } });

router.post("/upload-audio", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    // Upload to S3
    const filename = `audio-${Date.now()}.${req.file.mimetype.split('/')[1]}`;
    const result = await storagePut(
      `voice/${filename}`,
      req.file.buffer,
      req.file.mimetype
    );

    res.json({ url: result.url });
  } catch (error) {
    console.error("Upload error:", error);
    res.status(500).json({ error: "Upload failed" });
  }
});

export default router;
