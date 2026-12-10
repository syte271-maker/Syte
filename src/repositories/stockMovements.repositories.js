import StockMovement from "../database/models/StockMovements.js";

const createStockMovementRepositories = async (data) => {
    const movement = await StockMovement.create(data);
    return movement.populate({
        path: "items.productId",
        select: "name"
    });
}

const getAllStockMovementsRepositories = async () => await StockMovement.find().sort({ createdAt: -1 });

const getStockMovementByIdRepositories = (id) =>
    StockMovement.findById(id).populate({ path: "items.productId", select: "name" });

export {
    createStockMovementRepositories,
    getAllStockMovementsRepositories,
    getStockMovementByIdRepositories
}