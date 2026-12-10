import { createCategoryRepositories, getAllCategoriesRepositories, getCategoryByIdRepositories, getProductsByCategoryRepositories, updateCategoryRepositories, deleteCategoryRepositories } from "../repositories/category.repositories.js";

const createCategoryService = async (name) => {
    if (!name) throw new Error("Nome da categoria inválido.");

    const categories = await getAllCategoriesRepositories();
    const categoryExists = categories.some(category => category.name.toLowerCase() === name.toLowerCase());
    if (categoryExists) throw new Error("Categoria já existe.");

    const newCategory = await createCategoryRepositories(name);
    if (!newCategory) throw new Error("Erro ao criar categoria.");

    return newCategory;
}

const getAllCategoriesService = async () => {
    const categories = await getAllCategoriesRepositories();
    if (!categories) throw new Error("Erro ao obter categorias.");

    return categories;
}

const getProductsByCategoryService = async (id) => {
    if (!id) throw new Error("ID de categoria inválido");

    const category = await getCategoryByIdRepositories(id);
    if (!category) throw new Error("Categoria não encontrada");

    const products = await getProductsByCategoryRepositories(id);
    if (!products) throw new Error("Algo deu errado ao buscar os produtos desta categoria.");

    return products;
}

const updateCategoryService = async (id, name) => {
    if (!id) throw new Error("ID de categoria inválido");
    if (!name) throw new Error("Nome de categoria inválido");

    const category = await getCategoryByIdRepositories(id);
    if (!category) throw new Error("Categoria para atualizar não encontrada.");

    const categories = await getAllCategoriesRepositories();
    const categoryExists = categories.some(category => category.name.toLowerCase() === name.toLowerCase());
    if (categoryExists) throw new Error("Já existe uma categoria com esse nome.");

    const updatedCategory = await updateCategoryRepositories(id, name);
    if (!updatedCategory) throw new Error("Erro ao atualizar categoria.");

    return updatedCategory;
}

const deleteCategoryService = async (id) => {
    if(!id) throw new Error("ID de categoria inválido");

    const category = await getCategoryByIdRepositories(id);
    if(!category) throw new Error("Categoria para deletar não encontrada.");

    const deletedCategory = await deleteCategoryRepositories(id);
    if (!deletedCategory) throw new Error("Erro ao deletar categoria.");

    return deletedCategory
}

export {
    createCategoryService,
    getAllCategoriesService,
    getProductsByCategoryService,
    updateCategoryService,
    deleteCategoryService
}
