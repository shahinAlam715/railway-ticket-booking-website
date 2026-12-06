import type { Request, Response } from 'express';
import paymentService from './payment.service';

const Controlpayments = async(req: Request, res: Response)=>{
        const paymentData = await paymentService.loadPayments()
        res.send({data: paymentData})
}

export default {
    Controlpayments
}