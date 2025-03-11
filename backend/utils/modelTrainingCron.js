// utils/modelTrainingCron.js
import cron from "node-cron";
import { PythonShell } from "python-shell";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

// Get the directory name
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Path to the model directory and file
const MODEL_DIR = path.join(__dirname, "..", "ml_models");
const MODEL_PATH = path.join(MODEL_DIR, "product_recommender.pkl");
const PYTHON_SCRIPT = path.join(MODEL_DIR, "recommendation_model.py");

// Path to the virtual environment Python executable
const ROOT_DIR = path.join(__dirname, "..", "..");
const PYTHON_PATH = process.env.PYTHON_PATH;

console.log("Using python", PYTHON_PATH);

// Ensure the model directory exists
if (!fs.existsSync(MODEL_DIR)) {
  fs.mkdirSync(MODEL_DIR, { recursive: true });
}

/**
 * Run the Python model training script
 * @returns {Promise} A promise that resolves with the training results
 */
export const trainModel = () => {
  return new Promise((resolve, reject) => {
    console.log("Starting model training...");

    const options = {
      mode: "json",
      pythonPath: PYTHON_PATH, // Use virtual environment Python
      args: ["train", MODEL_PATH],
    };

    PythonShell.run(PYTHON_SCRIPT, options)
      .then((results) => {
        if (!results || results.length === 0) {
          console.error("No results returned from Python script");
          reject(new Error("No results returned from Python script"));
          return;
        }

        const result = results[0];
        console.log("Model training completed, result:", result);

        if (result && result.status === "success") {
          resolve(result);
        } else if (result) {
          reject(
            new Error(result.message || "Unknown error in model training")
          );
        } else {
          reject(new Error("Invalid result format from Python script"));
        }
      })
      .catch((err) => {
        console.error("Error during model training:", err);
        reject(err);
      });
  });
};

/**
 * Get recommendations for a specific user
 * @param {string} userId - The user ID to get recommendations for
 * @param {number} topN - Number of recommendations to return
 * @returns {Promise} A promise that resolves with the recommendations
 */
export const getRecommendationsForUser = (userId, topN = 5) => {
  return new Promise((resolve, reject) => {
    // Check if model exists
    if (!fs.existsSync(MODEL_PATH)) {
      // Train model if it doesn't exist
      trainModel()
        .then(() => getRecommendationsForUser(userId, topN))
        .then(resolve)
        .catch(reject);
      return;
    }

    console.log(`Getting recommendations for user ${userId}...`);

    const options = {
      mode: "json",
      pythonPath: PYTHON_PATH, // Use virtual environment Python
      args: ["recommend", userId, MODEL_PATH, topN.toString()],
    };

    PythonShell.run(PYTHON_SCRIPT, options)
      .then((results) => {
        if (!results || results.length === 0) {
          console.error(
            "No results returned from Python script for recommendations"
          );
          reject(
            new Error(
              "No results returned from Python script for recommendations"
            )
          );
          return;
        }

        const result = results[0];
        console.log("Recommendations result:", result);

        if (result && result.status === "success" && result.recommendations) {
          resolve(result.recommendations);
        } else if (result && result.status === "success") {
          resolve([]); // Return empty array if no recommendations but success status
        } else if (result) {
          reject(
            new Error(result.message || "Unknown error getting recommendations")
          );
        } else {
          reject(new Error("Invalid result format from Python script"));
        }
      })
      .catch((err) => {
        console.error("Error getting recommendations:", err);
        reject(err);
      });
  });
};

/**
 * Initialize the model training cron job
 * @param {string} schedule - Cron schedule expression (default: every day at 2 AM)
 */
export const initModelTrainingCron = (schedule = "0 2 * * *") => {
  console.log(
    `Initializing model training cron job with schedule: ${schedule}`
  );

  // Schedule the cron job
  const job = cron.schedule(schedule, async () => {
    try {
      console.log(
        `Running scheduled model training at ${new Date().toISOString()}`
      );
      await trainModel();
      console.log("Scheduled model training completed successfully");
    } catch (error) {
      console.error("Scheduled model training failed:", error);
    }
  });

  // Run the model training immediately on startup if the model doesn't exist
  if (!fs.existsSync(MODEL_PATH)) {
    console.log("Model file not found, running initial training...");
    trainModel()
      .then(() => console.log("Initial model training completed"))
      .catch((err) => console.error("Initial model training failed:", err));
  }

  return job;
};

export default {
  initModelTrainingCron,
  trainModel,
  getRecommendationsForUser,
};
