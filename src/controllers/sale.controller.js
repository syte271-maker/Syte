import { cancelSaleService, createSaleService, getAllSalesService, getSaleByIdService, updateSaleService } from "../services/sale.service.js";

const createSaleController = async (req, res) => {
  const { items, installments, paymentMethod, category } = req.body

  try {
    const sale = await createSaleService(items, installments, paymentMethod, category)

    return res.status(201).send(sale)
  } catch (err) {
    return res.status(500).send({ message: "Algo deu errado ao criar esta venda.", error: err.message })
  }
};

const getAllSalesController = async (req, res) => {
  try {
    const sales = await getAllSalesService()

    return res.status(200).send(sales)
  } catch (err) {
    return res.status(500).send({ message: "Algo deu errado ao buscar as vendas.", error: err.message })
  }
};

const getSaleByIdController = async (req, res) => {
  const {id} = req.params

  try {
    const sale = await getSaleByIdService(id)

    return res.status(200).send(sale)
  } catch (err) {
    return res.status(500).send({ message: "Algo deu errado ao buscar esta venda.", error: err.message })
  }
};

const updateSaleController = async (req, res) => {
  const {id} = req.params
  const {items, paymentMethod, installments, category} = req.body

  try {
    const updatedSale = await updateSaleService(id, items, paymentMethod, installments, category)

    return res.status(200).send(updatedSale)
  } catch (err) {
    return res.status(500).send({ message: "Algo deu errado ao atualizar esta venda.", error: err.message })
  }
}

const cancelSaleController = async (req, res) => {
  const {id} = req.params

  try {
    const canceledSale = await cancelSaleService(id)

    return res.status(200).send(canceledSale)
  } catch (err) {
    return res.status(500).send({ message: "Algo deu errado ao cancelar esta venda.", error: err.message })
  }
}

export {
  createSaleController,
  getAllSalesController,
  getSaleByIdController,
  updateSaleController,
  cancelSaleController
};
