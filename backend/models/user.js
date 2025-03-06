import mongoose from "mongoose";

const installmentSchema = new mongoose.Schema({
  dueDate: { type: Date, required: true },
  amountDue: { type: Number, required: true },
  status: { type: String, enum: ["pending", "paid"], default: "pending" }
});

const userSchema = new mongoose.Schema({
  firstName: { type: String, required: true },  // First name
  surname: { type: String, required: true },  // Surname
  username: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  contactNo: { type: String, required: true },  
  age: { type: Number, required: true },  
  address: { type: String, required: true },  
  city: { type: String, required: true },  
  province: { type: String, required: true },  
  country: { type: String, required: true },  
  role: { type: String, enum: ["customer", "vendor"], required: true },
  product_list: [{ type: mongoose.Schema.Types.ObjectId, ref: "Product" }],
  idCardFront: { type: String },
  idCardBack: { type: String },

  // Installments for BNPL users
  installmentPlan: [installmentSchema]
});

export const User = mongoose.model("User", userSchema);
