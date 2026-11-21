import {Router} from "express";

import {createPurchaseController, getAllPurchasesController, getPurchaseByIdController, updatePurchaseController, deletePurchaseController} from "../controllers/sale.controller.js";

const purchaseRoute = Router();

purchaseRoute.post("/create", createPurchaseController);
purchaseRoute.get("/", getAllPurchasesController);
purchaseRoute.get("/:id", getPurchaseByIdController);
purchaseRoute.patch("/update/:id", updatePurchaseController);
purchaseRoute.delete("/delete/:id", deletePurchaseController);

export default purchaseRoute;
