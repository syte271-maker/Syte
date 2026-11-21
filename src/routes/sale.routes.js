import { Router } from "express";

import { createSaleController, getAllSalesController, getSaleByIdController } from "../controllers/sale.controller.js";

const saleRoute = Router();

saleRoute.post("/create", createSaleController);
saleRoute.get("/", getAllSalesController);
saleRoute.get("/:id", getSaleByIdController);

export default saleRoute;