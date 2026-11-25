import { getProductsByIdsRepositories, updateStockBulkRepositories } from "../repositories/product.repositories.js";
import { cancelPurchaseRepositories, createPurchaseRepositories, getAllPurchasesRepositories, getPurchaseByIdRepositories, updatePurchaseRepositories } from "../repositories/purchase.repositories.js";
import { createStockMovementRepositories } from "../repositories/stockMovements.repositories.js";

const createPurchaseService = async (supplier, items, paymentMethod, installments) => {
    if (!supplier || items.length === 0 || !paymentMethod) {
        throw new Error("Faltando campos obrigatórios.");
    }

    const formattedItems = items.map((item) => {
        const hasId = item.productId
        const hasQuantity = item.quantity > 0
        const hasPrice = item.unitPrice || item.subtotal

        if (!hasId || !hasQuantity || !hasPrice) {
            throw new Error("Faltando campos obrigatórios nos itens.");
        }

        const unitPrice = item.unitPrice ?? (item.subtotal / item.quantity);
        const subtotal = item.subtotal ?? (item.unitPrice * item.quantity);

        return {
            ...item,
            unitPrice: Number(unitPrice.toFixed(2)),
            subtotal: Number(subtotal.toFixed(2))
        }
    });

    const quantities = new Map();
    formattedItems.forEach((item) => {
        const key = String(item.productId);
        quantities.set(key, (quantities.get(key) || 0) + item.quantity);
    });

    const productIds = [...quantities.keys()];
    const products = await getProductsByIdsRepositories(productIds);
    if (products.length !== productIds.length) {
        throw new Error("Um ou mais produtos informados não existem.");
    }

    const total = Number(formattedItems.reduce((acc, item) => acc + item.subtotal, 0).toFixed(2))
    if (!installments) installments = 1;

    const installmentsValue = Number((total / installments).toFixed(2))

    const purchase = await createPurchaseRepositories({ supplier, items: formattedItems, paymentMethod, total, installments, installmentsValue })
    if (!purchase) {
        throw new Error("Algo deu errado ao registrar compra.")
    }

    await updateStockBulkRepositories(
        [...quantities].map(([productId, quantity]) => ({
            updateOne: {
                filter: { _id: productId },
                update: { $inc: { stock: quantity } },
            },
        }))
    );

    await createStockMovementRepositories({
        items: [...quantities].map(([productId, quantity]) => ({ productId, quantity })),
        reason: "compra",
        sourceId: purchase._id,
    });

    return {
        message: "Compra criada com sucesso",
        purchase
    }
}

const getAllPurchasesService = async () => {
    const purchases = await getAllPurchasesRepositories()
    if (!purchases) throw new Error("Algo deu errado ao buscar todas as compras.")

    if (purchases.length === 0) return { message: "Ainda não há nenhuma compra registrada." }

    return {
        message: "Compras buscadas com sucesso.",
        purchases
    }
}

const getPurchaseByIdService = async (id) => {
    if (!id) throw new Error("Insira o ID para buscar a compra")

    const purchase = await getPurchaseByIdRepositories(id)
    if (!purchase) throw new Error("Compra não encontrada.")

    return {
        message: "Compra encontrada com sucesso",
        purchase
    }
}

const updatePurchaseService = async (id, supplier, items, paymentMethod, installments) => {
    if (!id) throw new Error("Faltando ID da compra a atualizar.");

    if (!supplier && !items && !paymentMethod && !installments) {
        throw new Error("Pelo menos um campo deve ser atualizado.");
    }

    const purchase = await getPurchaseByIdRepositories(id);
    if (!purchase) throw new Error("Compra não encontrada.");
    if (purchase.status === "canceled") throw new Error("Compra cancelada não pode ser editada.");

    const updates = {};
    let stockOps = [];
    let movementItems = [];

    if (supplier !== undefined) updates.supplier = supplier;

    if (items !== undefined) {
        if (!Array.isArray(items) || items.length === 0) {
            throw new Error("A lista de itens deve conter pelo menos um item.");
        }

        const newItems = items.map((item) => {
            if (!item.productId || !(item.quantity > 0) || (item.unitPrice == null && item.subtotal == null)) {
                throw new Error("Cada item precisa de Id, quantidade e preço (unitário ou subtotal).");
            }
            const unitPrice = item.unitPrice ?? item.subtotal / item.quantity;
            const subtotal = item.subtotal ?? item.quantity * unitPrice;

            return {
                productId: item.productId,
                quantity: item.quantity,
                unitPrice: Number(unitPrice.toFixed(2)),
                subtotal: Number(subtotal.toFixed(2)),
            };
        });

        const merged = new Map();
        purchase.items.forEach((i) =>
            merged.set(String(i.productId), {
                productId: i.productId,
                quantity: i.quantity,
                unitPrice: i.unitPrice,
                subtotal: i.subtotal,
            })
        );
        newItems.forEach((i) => merged.set(String(i.productId), i));
        const finalItems = [...merged.values()];

        const oldQty = new Map(purchase.items.map((i) => [String(i.productId), i.quantity]));
        const diffs = finalItems
            .map((i) => ({
                productId: String(i.productId),
                diff: i.quantity - (oldQty.get(String(i.productId)) || 0),
            }))
            .filter(({ diff }) => diff !== 0);

        if (diffs.length > 0) {
            const productIds = diffs.map((d) => d.productId);
            const products = await getProductsByIdsRepositories(productIds);
            if (products.length !== productIds.length) {
                throw new Error("Um ou mais produtos informados não existem.");
            }

            const insufficient = products.find((p) => {
                const { diff } = diffs.find((d) => d.productId === String(p._id));
                return diff < 0 && p.stock < -diff;
            });
            if (insufficient) {
                throw new Error(`Estoque insuficiente para reduzir a compra do produto ${insufficient._id}.`);
            }

            stockOps = diffs.map(({ productId, diff }) => ({
                updateOne: {
                    filter: { _id: productId },
                    update: { $inc: { stock: diff } },
                },
            }));
            movementItems = diffs.map(({ productId, diff }) => ({ productId, quantity: diff }));
        }

        updates.items = finalItems;
        updates.total = Number(finalItems.reduce((acc, i) => acc + i.subtotal, 0).toFixed(2));
    }

    if (paymentMethod !== undefined) updates.paymentMethod = paymentMethod;

    if (installments !== undefined) {
        if (!Number.isInteger(installments) || installments < 1) {
            throw new Error("O número de parcelas deve ser um inteiro maior que zero.");
        }
        updates.installments = installments;
    }

    if (installments !== undefined || updates.total !== undefined) {
        const finalTotal = updates.total ?? purchase.total;
        const finalInstallments = updates.installments ?? purchase.installments;

        updates.installmentsValue = Math.round((finalTotal / finalInstallments) * 100) / 100;
    }

    const updatedPurchase = await updatePurchaseRepositories(id, updates);
    if (!updatedPurchase) throw new Error("Algo deu errado ao atualizar a compra.");

    if (stockOps.length > 0) {
        await updateStockBulkRepositories(stockOps);

        const inItems = movementItems.filter((m) => m.quantity > 0);
        const outItems = movementItems.filter((m) => m.quantity < 0);

        if (inItems.length > 0) {
            await createStockMovementRepositories({ items: inItems, reason: "compra", sourceId: id });
        }
        if (outItems.length > 0) {
            await createStockMovementRepositories({ items: outItems, reason: "cancelamento_compra", sourceId: id });
        }
    }

    return {
        message: "Compra atualizada com sucesso",
        updatedPurchase,
    };
};

const cancelPurchaseService = async (id) => {
    if (!id) throw new Error("Está faltando o ID da compra a ser cancelada.");

    const purchase = await getPurchaseByIdRepositories(id);
    if (!purchase) throw new Error("Compra não encontrada.");
    if (purchase.status === "canceled") throw new Error("A compra já está cancelada.");

    const quantities = new Map();
    purchase.items.forEach((item) => {
        const key = String(item.productId);
        quantities.set(key, (quantities.get(key) || 0) + item.quantity);
    });

    const productIds = [...quantities.keys()];
    const products = await getProductsByIdsRepositories(productIds);
    if (products.length !== productIds.length) {
        throw new Error("Um ou mais produtos da compra não existem mais.");
    }

    const insufficient = products.find((p) => p.stock < quantities.get(String(p._id)));
    if (insufficient) {
        throw new Error(`Estoque insuficiente para cancelar a compra (produto ${insufficient._id}).`);
    }

    const canceledPurchase = await cancelPurchaseRepositories(id);
    if (!canceledPurchase) throw new Error("Algo deu errado ao tentar cancelar a compra.");

    await updateStockBulkRepositories(
        [...quantities].map(([productId, quantity]) => ({
            updateOne: {
                filter: { _id: productId },
                update: { $inc: { stock: -quantity } },
            },
        }))
    );

    await createStockMovementRepositories({
        items: [...quantities].map(([productId, quantity]) => ({ productId, quantity: -quantity })),
        reason: "cancelamento_compra",
        sourceId: purchase._id,
    });

    return {
        message: "Compra cancelada com sucesso.",
        canceledPurchase,
    };
};

export {
    createPurchaseService,
    getAllPurchasesService,
    getPurchaseByIdService,
    updatePurchaseService,
    cancelPurchaseService
}