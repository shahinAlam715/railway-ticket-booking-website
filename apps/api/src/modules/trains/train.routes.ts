import { Router } from "express";
import Alltrain from "./train.Controler";


export const trainrouter = Router()

trainrouter.get('/', Alltrain.controlAlltrain);