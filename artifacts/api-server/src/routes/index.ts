import { Router, type IRouter } from "express";
import healthRouter from "./health";
import recyclingRouter from "./recycling";

const router: IRouter = Router();

router.use(healthRouter);
router.use(recyclingRouter);

export default router;
