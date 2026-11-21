import { createUserRepositories, findUserEmailReposiories, findAllUsersRepositories, findUserByIdRepositories } from "../repositories/user.repositories.js";

const createUserService = async (name, email, password) => {

    if (!name || !email || !password) {
        throw new Error("Missing required fields");
    }

    const foundUser = await findUserEmailReposiories(email);
    if (foundUser) {
        throw new Error("User already exists");
    }

    const user = await createUserRepositories(name, email, password);
    if (!user) {
        throw new Error("Error creating user");
    }

    return ({
        message: "User created successfully",
        user: {
            id: user._id,
            name,
            email
        }
    });
};

const findAllUserService = async () => {
    const users = await findAllUsersRepositories();
    if (!users) {
        throw new Error("Error finding users");
    }

    return users;
}

const findUserByIdService = async (id) => {

    const user = await findUserByIdRepositories(id);
    if (!user) {
        throw new Error("User not found");
    }

    return {
        message: "User found successfully",
        user
    };
}

export {
    createUserService,
    findAllUserService,
    findUserByIdService
}