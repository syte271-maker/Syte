import { cancelPurchaseService, createPurchaseService, getAllPurchasesService, getPurchaseByIdService, updatePurchaseService } from "../services/purchase.services.js";

const createPurchaseController = async (req, res) => {
  const { supplier, items, paymentMethod, total, installments, installmentsValue } = req.body;

  try {
    const purchase = await createPurchaseService(supplier, items, paymentMethod, total, installments, installmentsValue)

    return res.status(201).send({ message: "Compra registrada com sucesso.", purchase });
  } catch (err) {
    return res.status(500).send({ error: "Ocorreu um erro ao registrar compra.", message: err.message });
  }
};

const getAllPurchasesController = async (req, res) => {
  try {
    const purchases = await getAllPurchasesService()

    return res.status(200).send(purchases)
  } catch (err) {
    return res.status(500).send({ error: "Ocorreu um erro ao buscar todas as compras.", message: err.message })
  }
};

const getPurchaseByIdController = async (req, res) => {
  const {id} = req.params

  try {
    const purchase = await getPurchaseByIdService(id)

    return res.status(200).send(purchase)
  } catch (err) {
    return res.status(500).send({ error: "Ocorreu um erro ao buscar a compra.", message: err.message })
  }
};

const updatePurchaseController = async (req, res) => {
  const {id} = req.params
  const {supplier, items, paymentMethod, installments, installmentsValue} = req.body

  try {
    const updatedPurchase = await updatePurchaseService(id, supplier, items, paymentMethod, installments, installmentsValue)

    return res.status(200).send(updatedPurchase)
  } catch (err) {
    return res.status(500).send({ error: "Ocorreu um erro ao atualizar a compra.", message: err.message })
  }
};

const cancelPurchaseController = async (req, res) => {
  const {id} = req.params

  try {
    const canceledPurchase = await cancelPurchaseService(id)

    return res.status(200).send(canceledPurchase)
  } catch (err) {
    return res.status(500).send({ error: "Ocorreu um erro ao cancelar a compra.", message: err.message })
  }
};

export {
  createPurchaseController,
  getAllPurchasesController,
  getPurchaseByIdController,
  updatePurchaseController,
  cancelPurchaseController
};
