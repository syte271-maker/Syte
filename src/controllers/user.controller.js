import { createUserService, findAllUserService, findUserByIdService, updateUserService, deleteUserService } from "../services/user.service.js";

const createUserController = async (req, res) => {
    const { name, password } = req.body;

    try {
        const user = await createUserService(name, password);

        return res.status(201).send(user);

    } catch (err) {
        return res.status(500).send({ message: "Erro ao criar usuário", error: err.message });
    }
};

const authUserController = async (req, res) => {
    // Controller logic for authenticating a user
}

const findAllUserController = async (req, res) => {
    try {
        const users = await findAllUserService();
        return res.status(200).send(users);
    } catch (err) {
        return res.status(500).send({ message: "Erro ao buscar usuários", error: err.message });
    }
};

const findByIdUserController = async (req, res) => {
    const { id } = req.params;

    try {
        const user = await findUserByIdService(id);
        return res.status(200).send(user);

    } catch (err) {
        return res.status(500).send({ message: "Erro ao buscar usuário pelo ID", error: err.message });
    }
};

const updateUserController = async (req, res) => {
    const { id } = req.params;
    const { name, password } = req.body;

    try {
        const user = await updateUserService(id, name, password);

        return res.status(200).send(user);

    } catch (err) {
        return res.status(500).send({ message: "Erro ao atualizar usuário", error: err.message });
    }
};

const deleteUserController = async (req, res) => {
    const { id } = req.params;
    //const {name, password} = req.body;
    //Futuramente adicionar verificação de nome e senha para deletar usuário

    try {
        const user = await deleteUserService(id);

        return res.status(200).send(user);
    } catch (err) {
        return res.status(500).send({ message: "Erro ao deletar usuário", error: err.message });
    }
};

export {
    createUserController,
    authUserController,
    findAllUserController,
    findByIdUserController,
    updateUserController,
    deleteUserController
};
