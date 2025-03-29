// Import necessary modules and models
import { Product } from "../models/product.js";
import { unlink } from "fs/promises";

// Add a new product
export const createProduct = async (req, res) => {
  try {
    const { name, price, description, brand, category, inventory_left, owner } =
      req.body;
    const image = req.file ? req.file.filename : null;

    if (!name || !price || !description || !owner || !image) {
      return res.status(400).json({
        error:
          "Missing required fields: name, price, description, owner, or image.",
      });
    }

    const defaultBrand = brand || "Unknown Brand";
    const defaultCategory = category || "Miscellaneous";
    const defaultInventoryLeft = inventory_left || 0;

    const newProduct = await Product.create({
      name,
      price,
      description,
      brand: defaultBrand,
      category: defaultCategory,
      inventory_left: defaultInventoryLeft,
      owner,
      image,
    });

    res.status(201).json({
      success: true,
      product: newProduct,
      message:
        "Product created successfully. Missing fields were filled with default values.",
    });
  } catch (error) {
    console.error("Error creating product:", error.message);
    res
      .status(500)
      .json({ error: "Failed to create product. Please try again." });
  }
};

// Get all products
export const getAllProducts = async (req, res) => {
  try {
    const products = await Product.find();
    return res.status(200).json({ products });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

// Get a single product by ID
export const getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findById(id).populate(
      "owner",
      "firstName surname username email contactNo"
    );

    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    return res.status(200).json({ product });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

export const giveReview = async (req, res) => {
  const { review, rating } = req.body;
  const product = await Product.findById(req.params.id);

  if (!product) {
    return res.status(404).json({ error: "Product not found" });
  }

  product.reviews.push(review);
  if (product.rating === 0) {
    product.rating = rating;
  } else {
    product.rating = (product.rating + rating) / 2; // Update avg rating
  }
  await product.save();

  res.json({ success: true, message: "Review added" });
};

// Update a product by ID
export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      name,
      price,
      description,
      brand,
      category,
      inventory_left,
      removeImage,
    } = req.body;
    let product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    // Handle image removal or replacement
    if (removeImage && product.image) {
      try {
        await unlink(`uploads/${product.image}`);
        product.image = null;
      } catch (error) {
        console.error("Error deleting image file:", error);
      }
    }

    if (req.file) {
      if (product.image) {
        try {
          await unlink(`uploads/${product.image}`);
        } catch (error) {
          console.error("Error deleting old image file:", error);
        }
      }
      product.image = req.file.filename;
    }

    // Update other fields
    product.name = name || product.name;
    product.price = price || product.price;
    product.description = description || product.description;
    product.brand = brand || product.brand;
    product.category = category || product.category;
    product.inventory_left = inventory_left || product.inventory_left;

    const updatedProduct = await product.save();

    return res.status(200).json({
      success: true,
      product: updatedProduct,
      message: "Product updated successfully.",
    });
  } catch (error) {
    console.error("Error updating product:", error.message);
    res
      .status(500)
      .json({ error: "Failed to update product. Please try again." });
  }
};

// Delete a product by ID
export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    if (product.image) {
      try {
        await unlink(`uploads/${product.image}`);
      } catch (error) {
        console.error("Error deleting image file:", error);
      }
    }

    await Product.findByIdAndDelete(id);
    return res.status(200).json({ message: "Product deleted successfully" });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

export const setInventory = async (req, res) => {
  try {
    const { id } = req.params;
    const { amount } = req.body;

    if (amount === undefined || amount < 0) {
      return res.status(400).json({ error: "Invalid inventory amount." });
    }

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ error: "Product not found." });
    }

    product.inventory_left = amount; // Directly set the inventory amount
    await product.save();

    return res.status(200).json({
      success: true,
      message: "Inventory set successfully.",
      product,
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

// Decrease inventory by a specified amount
export const decreaseInventory = async (req, res) => {
  try {
    const { id } = req.params;
    const { amount } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({ error: "Invalid amount specified." });
    }

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ error: "Product not found." });
    }

    if (product.inventory_left < amount) {
      return res
        .status(400)
        .json({ error: "Insufficient inventory. Cannot reduce below 0." });
    }

    product.inventory_left -= amount;
    await product.save();

    return res.status(200).json({
      success: true,
      message: "Inventory updated successfully.",
      product,
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

// Increase inventory by a specified amount
export const increaseInventory = async (req, res) => {
  try {
    const { id } = req.params;
    const { amount } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({ error: "Invalid amount specified." });
    }

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ error: "Product not found." });
    }

    product.inventory_left += amount;
    await product.save();

    return res.status(200).json({
      success: true,
      message: "Inventory updated successfully.",
      product,
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

// Fetch products for a specific vendor
export const vendorproducts = async (req, res) => {
  const { vendorId } = req.query;

  try {
    const products = await Product.find({ owner: vendorId });

    if (products.length === 0) {
      return res
        .status(404)
        .json({ success: false, message: "No products found for this vendor" });
    }

    res.json({ success: true, products });
  } catch (error) {
    console.error("Error fetching vendor products:", error);
    res
      .status(500)
      .json({ success: false, message: "Error fetching vendor products" });
  }
};

// Get vendor ID of a specific product
export const getVendorIdByProductId = async (req, res) => {
  try {
    const { id } = req.params; // Product ID from request params

    const product = await Product.findById(id).select("owner"); // Fetch only the owner field

    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    return res.status(200).json({ success: true, vendorId: product.owner });
  } catch (error) {
    console.error("Error fetching vendor ID:", error.message);
    return res
      .status(500)
      .json({ error: "Failed to fetch vendor ID. Please try again." });
  }
};

// // Add a new product
// export const createProduct = async (req, res) => {
//   try {
//     const {
//       name,
//       rating,
//       reviews,
//       price,
//       description,
//       image,
//       brand,
//       category,
//       owner, // Vendor ID
//       inventory_left,
//     } = req.body;

//     // Validate required fields
//     if (!name || !price || !description || !image || !brand || !category || !owner || !inventory_left || !reviews || !rating) {
//       return res.status(400).json({ error: 'All required fields must be filled, including the owner.' });
//     }

//     // Check if the owner is a valid vendor
//     const vendor = await User.findById(owner);
//     if (!vendor || vendor.role !== 'vendor') {
//       return res.status(403).json({ error: 'Only vendors can add products.' });
//     }

//     // Create the new product
//     const newProduct = await Product.create({
//       name,
//       rating,
//       reviews,
//       price,
//       description,
//       image,
//       brand,
//       category,
//       owner,
//       inventory_left,
//     });

//     // Add the product ID to the vendor's product_list
//     vendor.product_list.push(newProduct._id);
//     await vendor.save();

//     // Return the created product with its ID
//     return res.status(201).json({
//       success: true,
//       product: {
//         id: newProduct._id,
//         name: newProduct.name,
//         rating: newProduct.rating,
//         reviews: newProduct.reviews,
//         price: newProduct.price,
//         description: newProduct.description,
//         image: newProduct.image,
//         brand: newProduct.brand,
//         category: newProduct.category,
//         owner: newProduct.owner,
//         inventory_left: newProduct.inventory_left,
//       },
//     });
//   } catch (error) {
//     return res.status(500).json({ error: error.message });
//   }
// };

// // Delete a product by ID
// export const deleteProduct = async (req, res) => {
//   try {
//     const { id } = req.params;

//     // Find the product to get its owner
//     const product = await Product.findById(id);
//     if (!product) {
//       return res.status(404).json({ error: 'Product not found' });
//     }

//     // Delete the product
//     const deletedProduct = await Product.findByIdAndDelete(id);
//     if (!deletedProduct) {
//       return res.status(404).json({ error: 'Product not found' });
//     }

//     // Remove the product ID from the vendor's product_list
//     const vendor = await User.findById(product.owner);
//     if (vendor) {
//       vendor.product_list = vendor.product_list.filter(
//         (productId) => productId.toString() !== id
//       );
//       await vendor.save();
//     }

//     return res.status(200).json({ message: 'Product deleted successfully' });
//   } catch (error) {
//     return res.status(500).json({ error: error.message });
//   }
// };

// // Search Products
// export const search = async (req, res) => {
//   try {
//     const { keyword, category, brand, minPrice, maxPrice } = req.query;

//     let query = {};
//     if (keyword) query.productName = { $regex: keyword, $options: 'i' };
//     if (category) query.category = category;
//     if (brand) query.brandName = brand;
//     if (minPrice) query.price = { ...query.price, $gte: Number(minPrice) };
//     if (maxPrice) query.price = { ...query.price, $lte: Number(maxPrice) };

//     const products = await Product.find(query);

//     if (products.length === 0) {
//       return res.status(404).json({ message: 'No products found. Try using different keywords.' });
//     }

//     return res.status(200).json(products);
//   } catch (error) {
//     return res.status(500).json({ error: error.message });
//   }
// };
