import express from "express";
import multer from "multer";
import path from "path";
import { z } from "zod";

const router = express.Router();

// Configure multer for training data uploads
const storage = multer.diskStorage({
  destination: (req: any, file: any, cb: any) => {
    cb(null, 'uploads/training/');
  },
  filename: (req: any, file: any, cb: any) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage,
  limits: {
    fileSize: 100 * 1024 * 1024 // 100MB limit
  },
  fileFilter: (req: any, file: any, cb: any) => {
    const allowedExtensions = ['.csv', '.json', '.txt', '.parquet', '.jsonl', '.tsv', '.xlsx'];
    const fileExtension = path.extname(file.originalname).toLowerCase();
    
    if (allowedExtensions.includes(fileExtension)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only data files are allowed.'));
    }
  }
});

// Contribute training data endpoint
router.post('/contribute', upload.single('file'), async (req: any, res: any) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const contributionData = {
      modelId: req.body.modelId,
      dataType: req.body.dataType,
      description: req.body.description,
      walletAddress: req.body.walletAddress,
      privacyLevel: req.body.privacyLevel,
      contributionType: req.body.contributionType,
      filePath: req.file.path,
      fileName: req.file.originalname,
      fileSize: req.file.size,
      contributedAt: new Date()
    };

    // Calculate reward based on contribution type and data size
    const baseReward = contributionData.contributionType === 'training' ? 25 : 
                      contributionData.contributionType === 'validation' ? 15 : 10;
    const sizeMultiplier = Math.min(req.file.size / (1024 * 1024), 50) / 50;
    const privacyBonus = contributionData.privacyLevel === 'encrypted' ? 1.2 : 1.0;
    const rewardTokens = Math.round(baseReward * (1 + sizeMultiplier) * privacyBonus);

    // Here you would typically save to database
    console.log('Training data contributed:', contributionData);

    res.json({
      success: true,
      contributionId: `contrib_${Date.now()}`,
      message: 'Training data contributed successfully',
      rewardTokens
    });

  } catch (error) {
    console.error('Contribution error:', error);
    res.status(500).json({ error: 'Contribution failed' });
  }
});

// Get user contributions
router.get('/contributions/:walletAddress', async (req, res) => {
  try {
    const { walletAddress } = req.params;
    
    // Mock data - would come from database
    const contributions = [
      {
        id: "1",
        modelId: "model_1",
        type: "training",
        description: "Code debugging examples",
        rewardEarned: 25,
        status: "approved",
        contributedAt: new Date(Date.now() - 86400000) // 1 day ago
      }
    ];

    res.json(contributions);
  } catch (error) {
    console.error('Error fetching contributions:', error);
    res.status(500).json({ error: 'Failed to fetch contributions' });
  }
});

export default router;