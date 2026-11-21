import { createUserService, findAllUserService, findUserByIdService } from "../services/user.service.js";

const createUserController = async (req, res) => {
    const { name, email, password } = req.body;

    try {

        const user = await createUserService(name, email, password);

        return res.status(201).send(user);

    } catch (err) {
        return res.status(500).send({ message: "Error creating user", error: err.message });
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
        return res.status(500).send({ message: "Error finding users", error: err.message });
    }
};

const findByIdUserController = async (req, res) => {
    const { id } = req.params;
    if (!id) {
        return res.status(400).send({ message: "Missing user ID" });
    }

    try {
        const user = await findUserByIdService(id);
        if (!user) {
            return res.status(404).send({ message: "User not found" });
        }
        return res.status(200).send(user);

    } catch (err) {
        return res.status(500).send({ message: "Error finding user by ID", error: err.message });
    }
};

const updateUserController = async (req, res) => {
    // Controller logic for updating a user
};

const deleteUserController = async (req, res) => {
    // Controller logic for deleting a user
};

export {
    createUserController,
    authUserController,
    findAllUserController,
    findByIdUserController,
    updateUserController,
    deleteUserController
};
