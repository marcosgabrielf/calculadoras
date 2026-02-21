import { Router } from "express";
import juroscompostos from "./app/controllers/juroscompostos.js";

const routes = new Router();

routes.post("/api/calculadoras/juroscompostos", juroscompostos.create);


export default routes;