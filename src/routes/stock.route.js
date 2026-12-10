import {Router} from "express"
import { lossStockMovementController, getAllStockMovementsController, getByIdStockMovementController, adjustmentStockMovementController } from "../controllers/stockMovements.controller.js"

const stockRoute = Router()

stockRoute.post("/loss", lossStockMovementController);
stockRoute.post("/adjustment", adjustmentStockMovementController);

stockRoute.get("/", getAllStockMovementsController);
stockRoute.get("/:id", getByIdStockMovementController);

export default stockRoute;
