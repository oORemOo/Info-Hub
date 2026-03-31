import { Router, type IRouter } from "express";
import healthRouter from "./health";
import announcementsRouter from "./announcements";
import manualsRouter from "./manuals";
import uploadRouter from "./upload";
import adminRouter from "./admin";

const router: IRouter = Router();

router.use(healthRouter);
router.use(announcementsRouter);
router.use(manualsRouter);
router.use(uploadRouter);
router.use(adminRouter);

export default router;
