import { Router } from "express";
import { availlabilityrouter } from "../modules/availlabity/availlabity.route";
import { trainrouter } from "../modules/trains/train.routes";
import { paymentRoute } from "../modules/payments/payment.router";

const router = Router()

router.use("/availliblity", availlabilityrouter)
router.use("/trains", trainrouter)
router.use("/payments", paymentRoute)

export default router