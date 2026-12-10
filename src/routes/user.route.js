import {Router} from 'express'
import { createUserController, authUserController, findAllUserController, findByIdUserController, updateUserController, deleteUserController} from '../controllers/user.controller.js'

const userRoute = Router()

userRoute.post("/create", createUserController);
userRoute.post("/auth", authUserController);

userRoute.get("/", findAllUserController);
userRoute.get("/:id", findByIdUserController);

userRoute.patch("/update/:id", updateUserController);

userRoute.delete("/delete/:id", deleteUserController);

export default userRoute;
