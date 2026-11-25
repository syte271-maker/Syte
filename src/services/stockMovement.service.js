import { getProductsByIdsRepositories, updateStockBulkRepositories } from "../repositories/product.repositories.js";
import { createStockMovementRepositories, getAllStockMovementsRepositories, getStockMovementByIdRepositories } from "../repositories/stockMovements.repositories.js";

const lossStockMovementService = async (items, note) => {
    if (!Array.isArray(items) || items.length === 0) throw new Error("Pelo menos um item deve ser atualizado.");

    const quantities = new Map();
    items.forEach((item) => {
        if (!item.productId || !(item.quantity > 0)) {
            throw new Error("Cada item precisa de Id e quantidade maior que zero.");
        }
        const key = String(item.productId);
        quantities.set(key, (quantities.get(key) || 0) + item.quantity);
    });

    const productIds = [...quantities.keys()];
    const products = await getProductsByIdsRepositories(productIds);
    if (products.length !== productIds.length) {
        throw new Error("Um ou mais produtos informados não existem.");
    }

    const insufficient = products.find((p) => p.stock < quantities.get(String(p._id)));
    if (insufficient) {
        throw new Error(`Estoque insuficiente para o produto ${insufficient._id}.`);
    }

    const movement = await createStockMovementRepositories({
        items: [...quantities].map(([productId, quantity]) => ({
            productId,
            quantity: -quantity,
        })),
        reason: "perda",
        note,
    });
    if (!movement) throw new Error("Algo deu errado ao registrar a perda.");

    const stockOps = [...quantities].map(([productId, quantity]) => ({
        updateOne: {
            filter: { _id: productId },
            update: { $inc: { stock: -quantity } },
        },
    }));
    await updateStockBulkRepositories(stockOps);

    return {
        message: "Perda registrada com sucesso",
        movement,
    };
}

const adjustmentStockMovementService = async (items, note) => {
    if (!Array.isArray(items) || items.length === 0) throw new Error("Pelo menos um item deve ser atualizado.");

    const quantities = new Map();
    items.forEach((item) => {
        if (!item.productId || item.quantity === 0) {
            throw new Error("Cada item precisa de Id e quantidade diferente de zero.");
        }
        const key = String(item.productId);
        quantities.set(key, (quantities.get(key) || 0) + item.quantity);
    });

    for (const [key, qty] of quantities) {
        if (qty === 0) quantities.delete(key);
    }
    if (quantities.size === 0) {
        throw new Error("O ajuste não altera o estoque de nenhum produto.", 400);
    }

    const productIds = [...quantities.keys()];
    const products = await getProductsByIdsRepositories(productIds);
    if (products.length !== productIds.length) {
        throw new Error("Um ou mais produtos informados não existem.");
    }

    const negative = products.find((p) => p.stock + quantities.get(String(p._id)) < 0);
    if (negative) {
        throw new Error(`O ajuste deixaria o estoque do produto ${negative._id} negativo.`, 400);
    }

    const movement = await createStockMovementRepositories({
        items: [...quantities].map(([productId, quantity]) => ({
            productId,
            quantity,
        })),
        reason: "ajuste",
        note
    });
    if (!movement) throw new Error("Algo deu errado ao registrar o ajuste.");

    const stockOps = [...quantities].map(([productId, quantity]) => ({
        updateOne: {
            filter: { _id: productId },
            update: { $inc: { stock: quantity } },
        },
    }));
    await updateStockBulkRepositories(stockOps);

    return {
        message: "Ajuste registrado com sucesso",
        movement,
    };
}

const getAllStockMovementsService = async () => {
    const movements = await getAllStockMovementsRepositories()
    if (!movements) throw new Error("Algo deu errado ao buscar todas as movimentações")
    if (movements === 0) return {message: "Ainda não há nenhuma movimentação feita."}

    return {
        message: "Movimentações buscadas com sucesso!",
        movements
    }

}

const getStockMovementByIdService = async (id) => {
    if(!id) throw new Error("Envie o ID da movimentação a ser buscada.")
    
    const movement = await getStockMovementByIdRepositories(id)
    if(!movement) throw new Error("Movimentação não encontrada.")

    return {
        message: "Movimentação encontrada com sucesso.",
        movement
    }
}

export {
    lossStockMovementService,
    adjustmentStockMovementService,
    getAllStockMovementsService,
    getStockMovementByIdService
}