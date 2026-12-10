import { Router } from "express";

import { cancelSaleController, createSaleController, getAllSalesController, getSaleByIdController, updateSaleController } from "../controllers/sale.controller.js";

const saleRoute = Router();

saleRoute.post("/create", createSaleController);

saleRoute.get("/", getAllSalesController);
saleRoute.get("/:id", getSaleByIdController);

saleRoute.patch("/update/:id", updateSaleController);

saleRoute.patch("/cancel/:id", cancelSaleController);

export default saleRoute;
