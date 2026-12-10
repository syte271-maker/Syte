import { createCategoryService, getAllCategoriesService, getProductsByCategoryService, updateCategoryService, deleteCategoryService } from "../services/category.service.js";

const createCategoryController = async (req, res) => {
  const { name } = req.body;

  try {
    const newCategory = await createCategoryService(name)
    return res.status(201).send(newCategory)

  } catch (err) {
    return res.status(500).send({ message: "Erro ao criar categoria.", error: err.message });
  }
};

const getAllCategoriesController = async (req, res) => {
  try {
    const categories = await getAllCategoriesService()
    return res.status(200).send(categories)

  } catch (err) {
    return res.status(500).send({ message: "Erro ao obter categorias.", error: err.message });
  }
};

const getProductsByCategoryIdController = async (req, res) => {
  const { id } = req.params;

  try {
    const products = await getProductsByCategoryService(id);
    return res.status(200).send(products)

  } catch (err) {
    return res.status(500).send({ message: "Erro ao obter produtos dessa categoria.", error: err.message });
  }
};

const updateCategoryController = async (req, res) => {
  const { id } = req.params;
  const { name } = req.body;

  try {
    const updatedCategory = await updateCategoryService(id, name);
    return res.status(200).send(updatedCategory)

  } catch (err) {
    return res.status(500).send({ message: "Erro ao atualizar categoria.", error: err.message });
  }
};

const deleteCategoryController = async (req, res) => {
  const { id } = req.params;
  try {
    const deletedCategory = await deleteCategoryService(id);
    return res.status(200).send(deletedCategory)

  } catch (err) {
    return res.status(500).send({ message: "Erro ao deletar categoria.", error: err.message });
  }
};

export {
  createCategoryController,
  getAllCategoriesController,
  getProductsByCategoryIdController,
  updateCategoryController,
  deleteCategoryController
}