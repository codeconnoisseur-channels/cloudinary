const express = require("express");
require("./config/database");
const userRouter = require("./routes/userRoutes");
const productRouter = require("./routes/productRoutes");
const app = express();
app.use(express.json());
app.use(userRouter);
app.use(productRouter);

const port = process.env.PORT;
app.listen(port, () => {
  console.log(`Server is listening on port: ${port}`);
});
