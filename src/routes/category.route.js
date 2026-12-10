import { Router } from "express";

import {createCategoryController, getAllCategoriesController, getProductsByCategoryIdController, updateCategoryController, deleteCategoryController } from "../controllers/category.controller.js";

const categoryRoute = Router();

categoryRoute.post("/create", createCategoryController);

categoryRoute.get("/", getAllCategoriesController);
categoryRoute.get("/:id/products", getProductsByCategoryIdController);

categoryRoute.patch("/update/:id", updateCategoryController);

categoryRoute.delete("/delete/:id", deleteCategoryController);

export default categoryRoute;
