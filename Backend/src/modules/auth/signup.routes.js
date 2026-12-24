import express, { Router } from "express"
import { signupController } from "./signup.controller.js"


const signupRouter = Router()

signupRouter.post("/",signupController)

export default signupRouter