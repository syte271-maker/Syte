import {Router} from "express";

import userRoute from "./user.route.js";
import productRoute from "./product.route.js";
import categoryRoute from "./category.route.js";
import purchaseRoute from "./purchase.route.js";
import saleRoute from "./sale.routes.js";
import stockRoute from "./stock.route.js";

const router = Router();

router.use((req, res, next) => {
    if(req.path === "/ping") return res.status(200).send("ok")
    next()
})
router.use("/users", userRoute);
router.use("/products", productRoute);
router.use("/categories", categoryRoute)
router.use("/purchases", purchaseRoute);
router.use("/sales", saleRoute);
router.use("/stock", stockRoute)

export default router;
