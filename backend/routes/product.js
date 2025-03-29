import express from "express";
import multer from "multer";
import path from "path";
import {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  decreaseInventory,
  increaseInventory,
  setInventory,
  vendorproducts,
  getVendorIdByProductId,
  giveReview,
} from "../controllers/product.js";

export const productRouter = express.Router();

// Multer configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/"); // Directory for storing files
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`); // Unique filename
  },
});

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    const fileTypes = /jpeg|jpg|png/;
    const extname = fileTypes.test(
      path.extname(file.originalname).toLowerCase()
    );
    const mimeType = fileTypes.test(file.mimetype);
    if (extname && mimeType) {
      cb(null, true);
    } else {
      cb(new Error("Only jpeg, jpg, or png images are allowed."));
    }
  },
});

// Routes
productRouter.post("/create", upload.single("image"), createProduct);
productRouter.get("/getAllProducts", getAllProducts);
productRouter.get("/getProductById/:id", getProductById);
productRouter.put(
  "/updateProduct/:id",
  upload.single("newImage"),
  updateProduct
); // Updated to handle new image upload
productRouter.delete("/deleteProduct/:id", deleteProduct);
productRouter.post("/decreaseInventory/:id", decreaseInventory);
productRouter.post("/increaseInventory/:id", increaseInventory);
productRouter.post("/setInventory/:id", setInventory);
productRouter.get("/vendorproducts/:id", vendorproducts);
productRouter.get("/getvenderid/:id", getVendorIdByProductId);
productRouter.post("/givereview/:id", giveReview);
