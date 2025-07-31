import { Router } from "express";
import { federatedLearningService } from "../services/federated-learning";
import { z } from "zod";

const router = Router();

// Device registration schema
const deviceRegistrationSchema = z.object({
  deviceId: z.string().min(1),
  walletAddress: z.string().regex(/^0x[a-fA-F0-9]{40}$/),
  computePower: z.number().min(0),
  memoryAvailable: z.number().min(0),
  networkBandwidth: z.number().min(0),
  availability: z.number().min(0).max(24),
  specializations: z.array(z.string()).optional().default([])
});

// Model update schema
const modelUpdateSchema = z.object({
  deviceId: z.string().min(1),
  taskId: z.string().min(1),
  modelParameters: z.record(z.any()),
  performanceMetrics: z.object({
    accuracy: z.number().min(0).max(1),
    loss: z.number().min(0),
    samples: z.number().min(1),
    computeTime: z.number().min(0)
  }),
  zkProof: z.string().optional(),
  signature: z.string().min(1)
});

// Register device for federated learning
router.post("/devices/register", async (req, res) => {
  try {
    const deviceData = deviceRegistrationSchema.parse(req.body);
    
    const success = await federatedLearningService.registerDevice({
      ...deviceData,
      reputation: 50 // Starting reputation
    });
    
    if (success) {
      res.json({ 
        message: "Device registered successfully for federated learning",
        deviceId: deviceData.deviceId,
        status: "registered"
      });
    } else {
      res.status(400).json({ error: "Failed to register device" });
    }
  } catch (error) {
    console.error("Device registration error:", error);
    res.status(400).json({ error: "Invalid device registration data" });
  }
});

// Get available tasks for a device
router.get("/devices/:deviceId/tasks", async (req, res) => {
  try {
    const { deviceId } = req.params;
    const tasks = await federatedLearningService.getAvailableTasks(deviceId);
    
    res.json({
      availableTasks: tasks,
      count: tasks.length
    });
  } catch (error) {
    console.error("Failed to get available tasks:", error);
    res.status(400).json({ error: "Failed to retrieve tasks" });
  }
});

// Submit model update
router.post("/tasks/updates", async (req, res) => {
  try {
    const updateData = modelUpdateSchema.parse(req.body);
    
    const success = await federatedLearningService.submitModelUpdate(updateData);
    
    if (success) {
      res.json({
        message: "Model update submitted successfully",
        taskId: updateData.taskId,
        deviceId: updateData.deviceId,
        status: "accepted"
      });
    } else {
      res.status(400).json({ error: "Failed to submit model update" });
    }
  } catch (error) {
    console.error("Model update error:", error);
    res.status(400).json({ error: "Invalid model update data" });
  }
});

// Create federated learning task
router.post("/tasks", async (req, res) => {
  try {
    const taskSchema = z.object({
      modelId: z.string().min(1),
      taskType: z.enum(['training', 'validation', 'inference']),
      requiredDevices: z.number().min(1),
      minReputation: z.number().optional(),
      specialization: z.string().optional(),
      rewardPerDevice: z.number().min(0),
      timeoutHours: z.number().min(1).max(168) // Max 1 week
    });

    const taskData = taskSchema.parse(req.body);
    
    const taskId = await federatedLearningService.createFederatedTask(
      taskData.modelId,
      taskData.taskType,
      {
        requiredDevices: taskData.requiredDevices,
        minReputation: taskData.minReputation,
        specialization: taskData.specialization,
        rewardPerDevice: taskData.rewardPerDevice,
        timeoutHours: taskData.timeoutHours
      }
    );
    
    res.json({
      message: "Federated learning task created successfully",
      taskId,
      modelId: taskData.modelId,
      taskType: taskData.taskType,
      status: "open"
    });
  } catch (error) {
    console.error("Task creation error:", error);
    res.status(400).json({ error: "Failed to create federated task" });
  }
});

// Get network statistics
router.get("/network/stats", async (req, res) => {
  try {
    const stats = await federatedLearningService.getNetworkStats();
    res.json(stats);
  } catch (error) {
    console.error("Failed to get network stats:", error);
    res.status(500).json({ error: "Failed to retrieve network statistics" });
  }
});

export default router;