import { Router } from "express";

import { createProductController, getAllProductsController, getProductByIdController, updateProductController, deleteProductController } from "../controllers/product.controller.js";

const productRoute = Router();

productRoute.post("/create", createProductController);

productRoute.get("/", getAllProductsController);
productRoute.get("/:id", getProductByIdController);

productRoute.patch("/update/:id", updateProductController);

productRoute.delete("/delete/:id", deleteProductController);

export default productRoute;
