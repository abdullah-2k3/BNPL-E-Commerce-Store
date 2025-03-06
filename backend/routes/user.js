import express from "express";
import { changePassword, createUser, getUsers, checkUsername, checkPassword, addProductToList, removeProductFromList } from "../controllers/user.js";

export const userRouter = express.Router();

userRouter.post("/create", createUser);
userRouter.post("/getuser", getUsers);
userRouter.post("/checkusername", checkUsername);
userRouter.post("/checkpassword", checkPassword);
userRouter.post("/changepassword", changePassword);
userRouter.post("/addproduct", addProductToList);
userRouter.post("/removeproduct", removeProductFromList);

userRouter.get('/:id', async (req, res) => {  // FIXED: Use userRouter instead of router
  try {
    const user = await User.findById(req.params.id).select('name');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching user details' });
  }
});
