import { cancelSaleRepositories, createSaleRepositories, getAllSalesRepositories, getSaleByIdRepositories, updateSaleRepositories } from "../repositories/sale.repositories.js";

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

    const total = Number(formattedItems.reduce((acc, item) => acc + item.subtotal, 0).toFixed(2));

    if (!installments) installments = 1;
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
    if (!id) throw new Error("Insira o Id da venda a atualizar.")

    if (!category && !items && !paymentMethod && !installments) throw new Error("Pelo menos um campo deve ser atualizado.");

    const sale = await getSaleByIdRepositories(id);
    if (!sale) throw new Error("Venda não encontrada.");
    if (sale.status === "canceled") throw new Error("Venda cancelada não pode ser editada.")

    const updates = {};
    let stockOps = {};

    if (category !== undefined) updates.category = category;

    if (items !== undefined) {
        if (!Array.isArray(items) || items.length === 0) {
            throw new Error("A lista de itens deve conter pelo menos um item.");
        }

        const newItems = items.map((item) => {
            if (!item.productId || item.quantity > 0 || (item.unitPrice == null && item.subtotal == null)) {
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
        const finalTotal = updates.total ?? sale.total;
        const finalInstallments = updates.installments ?? sale.installments;

        updates.installmentsValue = Math.round((finalTotal / finalInstallments) * 100) / 100;
    }

    const updatedSale = await updateSaleRepositories(id, updates);

    return {
        message: "Venda atualizada com sucesso",
        updatedSale
    };
}

const cancelSaleService = async (id) => {
    if(!id) throw new Error("Insira o Id da venda a cancelar.")

    const sale = await getSaleByIdRepositories(id)
    if(!sale) throw new Error("Venda não encontrada")
    
    const canceledSale = await cancelSaleRepositories(id)
    if(!canceledSale) throw new Error("Algo deu errado ao cancelar a venda")

    return {
        message: "Venda cancelada com sucesso.",
        canceledSale
    }
}

export {
    createSaleService,
    getAllSalesService,
    getSaleByIdService,
    updateSaleService,
    cancelSaleService
}