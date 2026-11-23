import { createProductService, getAllProductsService, findProductByIdServices, updateProductService, deleteProductService } from "../services/product.service.js";

const createProductController = async (req, res) => {
  const { name, price, description, category } = req.body;

  try {
    const product = await createProductService(name, price, description, category);

    return res.status(201).send(product);
  } catch (err) {
    return res.status(500).send({ message: "Erro ao criar produto", error: err.message });
  }
};

const getAllProductsController = async (req, res) => {
  try {
    const products = await getAllProductsService();

    return res.status(200).send(products);
  } catch (err) {
    return res.status(500).send({ message: "Erro ao buscar produtos", error: err.message });
  }
};

const getProductByIdController = async (req, res) => {
  const { id } = req.params;

  try {
    const product = await findProductByIdServices(id);

    return res.status(200).send(product);
  } catch (err) {
    return res.status(500).send({ message: "Erro ao buscar produto", error: err.message });
  }
};

const updateProductController = async (req, res) => {
  const { id } = req.params;
  const { name, price, description, category } = req.body;

  try {
    const product = await updateProductService(id, name, price, description, category);

    return res.status(200).send(product);
  } catch (err) {
    return res.status(500).send({ message: "Erro ao atualizar produto", error: err.message });
  }
};

const deleteProductController = async (req, res) => {
  const { id } = req.params;

  try {
    const product = await deleteProductService(id);

    return res.status(200).send(product);
  } catch (err) {
    return res.status(500).send({ message: "Erro ao deletar produto", error: err.message });
  }
};

export {
  createProductController,
  getAllProductsController,
  getProductByIdController,
  updateProductController,
  deleteProductController
};
