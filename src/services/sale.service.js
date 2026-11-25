import { getProductsByIdsRepositories, updateStockBulkRepositories } from "../repositories/product.repositories.js";
import { cancelSaleRepositories, createSaleRepositories, getAllSalesRepositories, getSaleByIdRepositories, updateSaleRepositories } from "../repositories/sale.repositories.js";
import { createStockMovementRepositories } from "../repositories/stockMovements.repositories.js";

const createSaleService = async (items, installments, paymentMethod, category) => {
    if ((!Array.isArray(items) || items.length === 0) || !paymentMethod || !category) throw new Error("Estão faltando campos obrigatórios")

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
        throw new AppError("Um ou mais produtos informados não existem.", 404);
    }

    const insufficient = products.find((p) => p.stock < quantities.get(String(p._id)));
    if (insufficient) {
        throw new AppError(`Estoque insuficiente para o produto ${insufficient._id}.`, 400);
    }

    const total = Number(formattedItems.reduce((acc, item) => acc + item.subtotal, 0).toFixed(2));

    if (!installments && (!Number.isInteger(installments) || installments > 0)) installments = 1;
    const installmentsValue = Number((total / installments).toFixed(2));

    const body = {
        items: formattedItems,
        total,
        installments,
        installmentsValue,
        paymentMethod,
        category
    }

    const sale = await createSaleRepositories(body);
    if (!sale) throw new Error("Algo deu errado ao criar a venda.");

    await updateStockBulkRepositories(
        [...quantities].map(([productId, quantity]) => ({
            updateOne: { filter: { _id: productId }, update: { $inc: { stock: -quantity } } },
        }))
    );

    await createStockMovementRepositories({
        items: [...quantities].map(([productId, quantity]) => ({ productId, quantity: -quantity })),
        reason: "venda",
        sourceId: sale._id,
    });

    return {
        message: "Venda criada com sucesso",
        sale
    }
}

const getAllSalesService = async () => {
    const sales = await getAllSalesRepositories()
    if (!sales) throw new Error("Algo deu errado ao buscar as vendas.")

    if (sales.length === 0) return { message: "Ainda não tem nenhuma venda registrada." }

    return {
        message: "Vendas buscadas com sucesso.",
        sales
    }
}

const getSaleByIdService = async (id) => {
    if (!id) throw new Error("Insira o Id para buscar a venda. ")

    const sale = await getSaleByIdRepositories(id)
    if (!sale) throw new Error("Algo deu errado ao buscar a venda.")

    return {
        message: "Venda buscada com sucesso.",
        sale
    }
}

const updateSaleService = async (id, items, paymentMethod, installments, category) => {
    if (!id) throw new Error("Insira o Id da venda a atualizar.");

    if (!category && !items && !paymentMethod && !installments) {
        throw new Error("Pelo menos um campo deve ser atualizado.");
    }

    const sale = await getSaleByIdRepositories(id);
    if (!sale) throw new Error("Venda não encontrada.");
    if (sale.status === "canceled") throw new Error("Venda cancelada não pode ser editada.");

    const updates = {};
    let stockOps = [];
    let movementItems = [];

    if (category !== undefined) updates.category = category;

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
        sale.items.forEach((i) =>
            merged.set(String(i.productId), {
                productId: i.productId,
                quantity: i.quantity,
                unitPrice: i.unitPrice,
                subtotal: i.subtotal,
            })
        );
        newItems.forEach((i) => merged.set(String(i.productId), i));
        const finalItems = [...merged.values()];

        // Diferença de quantidade por produto (positivo = vendeu mais, negativo = vendeu menos)
        const oldQty = new Map(sale.items.map((i) => [String(i.productId), i.quantity]));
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

            // Só precisa de estoque quando a venda aumentou
            const insufficient = products.find((p) => {
                const { diff } = diffs.find((d) => d.productId === String(p._id));
                return diff > 0 && p.stock < diff;
            });
            if (insufficient) {
                throw new Error(`Estoque insuficiente para o produto ${insufficient._id}.`);
            }

            stockOps = diffs.map(({ productId, diff }) => ({
                updateOne: {
                    filter: { _id: productId },
                    update: { $inc: { stock: -diff } },
                },
            }));
            movementItems = diffs.map(({ productId, diff }) => ({ productId, quantity: -diff }));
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
        const finalTotal = updates.total ?? sale.total;
        const finalInstallments = updates.installments ?? sale.installments;

        updates.installmentsValue = Math.round((finalTotal / finalInstallments) * 100) / 100;
    }

    const updatedSale = await updateSaleRepositories(id, updates);
    if (!updatedSale) throw new Error("Algo deu errado ao atualizar a venda.");

    if (stockOps.length > 0) {
        await updateStockBulkRepositories(stockOps);

        // Movimentação de saída (venda aumentou) e de entrada (venda diminuiu), separadas por motivo
        const outItems = movementItems.filter((m) => m.quantity < 0);
        const inItems = movementItems.filter((m) => m.quantity > 0);

        if (outItems.length > 0) {
            await createStockMovementRepositories({ items: outItems, reason: "venda", sourceId: id });
        }
        if (inItems.length > 0) {
            await createStockMovementRepositories({ items: inItems, reason: "cancelamento_venda", sourceId: id });
        }
    }

    return {
        message: "Venda atualizada com sucesso",
        updatedSale,
    };
};

const cancelSaleService = async (id) => {
    if (!id) throw new Error("Insira o Id da venda a cancelar.");

    const sale = await getSaleByIdRepositories(id);
    if (!sale) throw new Error("Venda não encontrada.");
    if (sale.status === "canceled") throw new Error("Esta venda já está cancelada.");

    const canceledSale = await cancelSaleRepositories(id);
    if (!canceledSale) throw new Error("Algo deu errado ao cancelar a venda.");

    const quantities = new Map();
    sale.items.forEach((item) => {
        const key = String(item.productId);
        quantities.set(key, (quantities.get(key) || 0) + item.quantity);
    });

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
        reason: "cancelamento_venda",
        sourceId: sale._id,
    });

    return {
        message: "Venda cancelada com sucesso.",
        canceledSale,
    };
};

export {
    createSaleService,
    getAllSalesService,
    getSaleByIdService,
    updateSaleService,
    cancelSaleService
}