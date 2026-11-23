import { createProductRepositories, getAllProductsRepositories, getProductByIdRepositories, updateProductRepositories, deleteProductRepositories } from "../repositories/product.repositories.js";

const createProductService = async (name, price, description, category) => {
    if (!name || !price || !category) {
        throw new Error("Faltando campos obrigatórios");
    }

    const product = await createProductRepositories(name, price, description, category);
    if (!product) {
        throw new Error("Erro ao criar produto");
    }

    return {
        message: "Produto criado com sucesso",
        product,
    };
}

const getAllProductsService = async () => {
    const products = await getAllProductsRepositories();
    if (!products) {
        throw new Error("Erro ao buscar produtos");
    }

    return {
        message: "Produtos buscados com sucesso",
        products,
    };
}

const findProductByIdServices = async (id) => {
    const product = await getProductByIdRepositories(id);
    if (!product) {
        throw new Error("Produto não encontrado");
    }

    return {
        message: "Produto encontrado com sucesso",
        product,
    };
}

const updateProductService = async (id, name, price, description, category) => {
    if (!id) {
        throw new Error("ID do produto é obrigatório");
    }

    if (!name && !price && !description && !category) {
        throw new Error("Pelo menos um campo deve ser atualizado");
    }

    const findProduct = await getProductByIdRepositories(id);
    if (!findProduct) {
        throw new Error("Produto não encontrado");
    }

    const updatedProduct = await updateProductRepositories(id, name, price, description, category);
    if (!updatedProduct) {
        throw new Error("Erro ao atualizar produto");
    }

    return {
        message: "Produto atualizado com sucesso",
        product: updatedProduct,
    };
}

const deleteProductService = async (id) => {
    if (!id) {
        throw new Error("ID do produto é obrigatório");
    }

    const findProduct = await getProductByIdRepositories(id);
    if (!findProduct) {
        throw new Error("Produto não encontrado");
    }

    const deletedProduct = await deleteProductRepositories(id);
    if (!deletedProduct) {
        throw new Error("Erro ao deletar produto");
    }

    return {
        message: "Produto deletado com sucesso",
        product: deletedProduct,
    }
}

export {
    createProductService,
    getAllProductsService,
    findProductByIdServices,
    updateProductService,
    deleteProductService
}