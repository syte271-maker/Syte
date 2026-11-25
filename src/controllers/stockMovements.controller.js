import { adjustmentStockMovementService, getAllStockMovementsService, getStockMovementByIdService, lossStockMovementService } from "../services/stockMovement.service.js"

const lossStockMovementController = async (req, res) => {
    const { items, note } = req.body
    try {
        const lossMovement = await lossStockMovementService(items, note)

        return res.status(201).send(lossMovement)
    } catch (err) {
        return res.status(500).send({ message: "Algo deu errado ao registrar a perda.", error: err.message })
    }
}

const adjustmentStockMovementController = async (req, res) => {
    const { items, note } = req.body
    try {
        const adjustMovement = await adjustmentStockMovementService(items, note)

        return res.status(201).send(adjustMovement)
    } catch (err) {
        return res.status(500).send({ message: "Algo deu errado ao registrar o ajuste.", error: err.message })
    }
}

const getAllStockMovementsController = async (req, res) => {
    try {
        const movements = await getAllStockMovementsService()

        return res.status(200).send(movements)
    } catch (err) {
        return res.status(500).send({ message: "Algo deu errado ao buscar as movimentações.", error: err.message })
    }
}

const getByIdStockMovementController = async (req, res) => {
    const {id} = req.params
    try {
        const movement = await getStockMovementByIdService(id)

        return res.status(200).send(movement)
    } catch (err) {
        return res.status(500).send({ message: "Algo deu errado ao buscar a movimentação.", error: err.message })
    }
}

export {
    lossStockMovementController,
    adjustmentStockMovementController,
    getAllStockMovementsController,
    getByIdStockMovementController
}