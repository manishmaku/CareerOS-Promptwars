import { Router } from "express";
import { careerCoachRouter } from "./careerCoach.ts";
import { careerDiscoveryRouter } from "./careerDiscovery.ts";
import { careerPortfolioRouter } from "./careerPortfolio.ts";

export const careerRouter = Router();

careerRouter.use(careerDiscoveryRouter);
careerRouter.use(careerPortfolioRouter);
careerRouter.use(careerCoachRouter);
