import {Router} from "express";

import {createPurchaseController, getAllPurchasesController, getPurchaseByIdController, updatePurchaseController, cancelPurchaseController} from "../controllers/purchase.controller.js";

const purchaseRoute = Router();

purchaseRoute.post("/create", createPurchaseController);

purchaseRoute.get("/", getAllPurchasesController);
purchaseRoute.get("/:id", getPurchaseByIdController);

purchaseRoute.patch("/update/:id", updatePurchaseController);
purchaseRoute.patch("/cancel/:id", cancelPurchaseController);

export default purchaseRoute;
