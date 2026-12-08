import express from "express";
import cors from "cors";
import { GlobalErrorHandler } from "./Middleware/errorHandler.middleware.js";
import { authRouter } from "./Module/Authentication/auth.controller.js";
import { notFoundMiddleware } from "./Middleware/notFound.middleware.js";
import { PORT } from "./config/config.js";
import { connectDB } from "./DB/db.connection.js";
import { userRouter } from "./Module/User/user.controller.js";

async function bootstrap() {
  const app = express();
  await connectDB();
  app.use(express.json());
  app.use(cors({ origin: "http://localhost:4200" }));

  app.use("/auth", authRouter);
  app.use("/user", userRouter);

  app.use("{/*dummy}", notFoundMiddleware);
  app.use(GlobalErrorHandler);
  app.listen(PORT, () => {
    console.log(`App is running on port ${PORT}`);
  });
}

bootstrap();
