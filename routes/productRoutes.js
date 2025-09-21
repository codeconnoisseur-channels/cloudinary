const {
  addProduct,
  getAllProducts,
  getOneProduct,
  updateProduct,
  deleteProduct,
} = require("../controller/productController");

const router = require("express").Router();
const upload = require("../middleware/multer");

router.post("/product", upload.array("images", 5), addProduct);
router.get("/product", getAllProducts);
router.get("/product", getOneProduct);
router.patch("/product", upload.array("images", 5), updateProduct);
router.delete("/product", deleteProduct);

module.exports = router;
