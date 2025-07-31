import express from "express";
import multer from "multer";
import path from "path";
import { z } from "zod";

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req: any, file: any, cb: any) => {
    cb(null, 'uploads/models/');
  },
  filename: (req: any, file: any, cb: any) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage,
  limits: {
    fileSize: 500 * 1024 * 1024 // 500MB limit
  },
  fileFilter: (req: any, file: any, cb: any) => {
    const allowedExtensions = ['.pkl', '.h5', '.safetensors', '.onnx', '.pt', '.pth', '.pb', '.tflite'];
    const fileExtension = path.extname(file.originalname).toLowerCase();
    
    if (allowedExtensions.includes(fileExtension)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only AI model files are allowed.'));
    }
  }
});

// Upload model endpoint
router.post('/upload', upload.single('file'), async (req: any, res: any) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const modelData = {
      name: req.body.name,
      description: req.body.description,
      category: req.body.category,
      modelType: req.body.modelType,
      walletAddress: req.body.walletAddress,
      tags: JSON.parse(req.body.tags || '[]'),
      license: req.body.license,
      requirements: req.body.requirements,
      filePath: req.file.path,
      fileName: req.file.originalname,
      fileSize: req.file.size,
      uploadedAt: new Date()
    };

    // Here you would typically save to database
    console.log('Model uploaded:', modelData);

    res.json({
      success: true,
      modelId: `model_${Date.now()}`,
      message: 'Model uploaded successfully',
      rewardTokens: 50
    });

  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Upload failed' });
  }
});

// Get all models
router.get('/', async (req, res) => {
  try {
    // Mock data for now - would come from database
    const models = [
      {
        id: "1",
        name: "CodeAssist Pro",
        description: "Advanced code generation and debugging model",
        category: "nlp",
        downloadCount: 1250,
        rating: 4.8,
        creatorAddress: "0x742d35Cc6634C0532925a3b8D404fAdB6bB74F5C"
      },
      {
        id: "2", 
        name: "TextCraft GPT",
        description: "Creative writing and content generation",
        category: "nlp",
        downloadCount: 892,
        rating: 4.6,
        creatorAddress: "0x1A1f3aE3F7b2a4D1c9E8F6B5C4D3A2B1"
      },
      {
        id: "3",
        name: "VisionAI Ultra",
        description: "Advanced computer vision and image analysis",
        category: "vision",
        downloadCount: 654,
        rating: 4.9,
        creatorAddress: "0x9C8F7E6D5B4A3F2E1D9C8B7A6F5E4D3C"
      }
    ];

    res.json(models);
  } catch (error) {
    console.error('Error fetching models:', error);
    res.status(500).json({ error: 'Failed to fetch models' });
  }
});

export default router;