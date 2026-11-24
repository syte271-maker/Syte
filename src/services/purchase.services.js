import { cancelPurchaseRepositories, createPurchaseRepositories, getAllPurchasesRepositories, getPurchaseByIdRepositories, updatePurchaseRepositories } from "../repositories/purchase.repositories.js";

const createPurchaseService = async (supplier, items, paymentMethod, total, installments, installmentsValue) => {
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
    })

    const totalFinal = total ?
        Number(total) :
        Number(formattedItems.reduce((acc, item) => acc + item.subtotal, 0).toFixed(2))

    if (!installmentsValue) installmentsValue = totalFinal;
    if (!installments) installments = 1;

    const purchase = await createPurchaseRepositories({ supplier, items: formattedItems, paymentMethod, total: totalFinal, installments, installmentsValue })
    if (!purchase) {
        throw new Error("Algo deu errado ao registrar compra.")
    }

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

    if (!supplier && !items && !paymentMethod && !installments) throw new Error("Pelo menos um campo deve ser atualizado.");

    const purchase = await getPurchaseByIdRepositories(id);
    if (!purchase) throw new Error("Compra não encontrada.");
    if(pruchase.status === "canceled") throw new Error("Compra cancelada não pode ser editada.")

    const updates = {};
    let stockOps = {}

    if (supplier !== undefined) updates.supplier = supplier;

    if (items !== undefined) {
        if (!Array.isArray(items) || items.length === 0) {
            throw new Error("A lista de itens deve conter pelo menos um item.");
        }

        const newItems = items.map((item) => {
            if (!item.productId || !item.quantity || (item.unitPrice == null && item.subtotal == null)) {
                throw new Error("Cada item precisa de Id, quantidade e preço (unitário ou subtotal).");
            }
            const unitPrice = item.unitPrice ?? item.subtotal / item.quantity
            return {
                productId: item.productId,
                quantity: item.quantity,
                unitPrice,
                subtotal: item.subtotal ?? item.quantity * unitPrice,
            };
        });

        // logo depois do items.map que gera newItems
        const merged = new Map();
        purchase.items.forEach((i) =>
            merged.set(String(i.productId), {
                productId: i.productId,
                quantity: i.quantity,
                unitPrice: i.unitPrice,
                subtotal: i.subtotal,
            })
        );
        newItems.forEach((i) => merged.set(String(i.productId), i)); // existente é substituído, novo é adicionado
        const finalItems = [...merged.values()];

        updates.items = finalItems;
        updates.total = finalItems.reduce((acc, i) => acc + i.subtotal, 0);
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

    return {
        message: "Compra atualizada com sucesso",
        updatedPurchase
    };
}

const cancelPurchaseService = async (id) => {
    if(!id) throw new Error("Está faltando o ID da compra a ser cancelada.")

    const purchase = await getPurchaseByIdRepositories(id)
    if(!purchase) throw new Error("Compra não encontrada.")

    const canceledPurchase = await cancelPurchaseRepositories(id)
    if(!canceledPurchase) throw new Error("Algo deu errado ao tentar cancelar a compra.")
    if(canceledPurchase.status === "canceled") throw new Error("A compra já está cancelada")
    
    return {
        message: "Compra cancelada com sucesso.",
        canceledPurchase
    }
}

export {
    createPurchaseService,
    getAllPurchasesService,
    getPurchaseByIdService,
    updatePurchaseService,
    cancelPurchaseService
}