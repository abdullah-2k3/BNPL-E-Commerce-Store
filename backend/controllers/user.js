import { User } from "../models/user.js";
import multer from "multer";




export const getUsers = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: "Username and password are required" });
    }

    const user = await User.findOne({ username, password });

    if (!user) {
      return res.status(400).json({ error: "Invalid username or password" });
    }

    return res.status(200).json({ user });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

export const checkUsername = async (req, res) => {
  try {
    const { username } = req.body;

    if (!username) {
      return res.status(400).json({ error: "User: Check Username: Username Required" });
    }

    const users = await User.find({ username: username });


    return res.status(200).json({ users });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

export const checkPassword = async (req, res) => {
  try {
    const { password } = req.body;

    if (!password) {
      return res.status(400).json({ error: "User: Check Password: Password Required" });
    }

    const users = await User.find({ password: password});


    return res.status(200).json({ users });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

// export const getUsers = async (req, res) => {
//   try {
//     const { userId } = req.body;

//     if (!userId) {
//       return res.status(400).json({ error: "User: Get: UserId Required" });
//     }

//     let users = await User.findById(userId);


//     return res.status(200).json({ users });
//   } catch (error) {
//     return res.status(500).json({ error: error.message });
//   }
// };


export const changePassword = async (req, res) => {
  try {
    const { userId, password } = req.body;

    if (!userId) {
      return res.status(400).json({ error: "User: changePassword: User ID is required" });
    }

    let user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: "User: changePassword: User not found" });
    }

    if (password) {
      user.password = password;
    }
    await user.save();

    return res.status(200).json({ message: "User: Password Changed successfully", user });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};


export const addProductToList = async (req, res) => {
  try {
    const { userId, productId } = req.body;

    if (!userId || !productId) {
      return res.status(400).json({ error: "User ID and Product ID are required" });
    }

    // Find the user by ID
    let user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Add the product to the product_list if it's not already there
    if (!user.product_list.includes(productId)) {
      user.product_list.push(productId);
      await user.save();
    } else {
      return res.status(400).json({ error: "Product is already in the list" });
    }

    return res.status(200).json({ message: "Product added to product list successfully", user });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

export const removeProductFromList = async (req, res) => {
  try {
    const { userId, productId } = req.body;

    if (!userId || !productId) {
      return res.status(400).json({ error: "User ID and Product ID are required" });
    }

    // Find the user by ID
    let user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Check if the product exists in the product_list
    if (user.product_list.includes(productId)) {
      // Remove the product from the list
      user.product_list = user.product_list.filter((id) => id.toString() !== productId);
      await user.save();
      return res.status(200).json({ message: "Product removed from product list successfully", user });
    } else {
      return res.status(400).json({ error: "Product not found in the list" });
    }
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

// Multer configuration for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/"); // Store in the 'uploads' folder
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});

const upload = multer({ storage: storage }).fields([
  { name: "idCardFront", maxCount: 1 },
  { name: "idCardBack", maxCount: 1 }
]);

// Create User with ID Card Uploads
export const createUser = async (req, res) => {
  upload(req, res, async (err) => {
    if (err) {
      return res.status(500).json({ error: "File upload failed" });
    }

    const { firstName, surname, username, email, password, contactNo, age, address, city, province, country, role } = req.body;
    console.log(req.body);
    if (!firstName || !surname || !username || !email || !password || !contactNo || !age || !address || !city || !province || !country || !role) {
      return res.status(400).json({ error: "All fields are required." });
    }

    try {
      const user = new User({
        firstName,
        surname,
        username,
        email,
        password,
        contactNo,
        age,
        address,
        city,
        province,
        country,
        role,
        idCardFront: req.files && req.files.idCardFront ? req.files.idCardFront[0].path : null,
        idCardBack: req.files && req.files.idCardBack ? req.files.idCardBack[0].path : null
      });

      await user.save();
      res.status(201).json({ message: "User created successfully." });
    } catch (error) {
      console.error("Error creating user:", error);
      res.status(500).json({ error: "Failed to create user." });
    }
  });
};
// Calculate BNPL Installments
export const calculateBNPL = async (req, res) => {
  try {
    const { cartTotal } = req.body;
    
    if (!cartTotal || cartTotal <= 0) {
      return res.status(400).json({ error: "Invalid cart total." });
    }

    const today = new Date();
    const installmentAmount = (cartTotal / 3).toFixed(2);
    
    const installments = [
      { month: today.toLocaleString("default", { month: "long" }), amount: installmentAmount },
      { month: new Date(today.setMonth(today.getMonth() + 1)).toLocaleString("default", { month: "long" }), amount: installmentAmount },
      { month: new Date(today.setMonth(today.getMonth() + 1)).toLocaleString("default", { month: "long" }), amount: installmentAmount }
    ];

    return res.status(200).json({ installments });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};


