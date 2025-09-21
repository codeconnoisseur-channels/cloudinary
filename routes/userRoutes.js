const {
  createUser,
  deleteUser,
  allUsers,
  oneUser,
  updateUser,
} = require("../controller/userController");

const router = require("express").Router();
const upload = require("../middleware/multer");

router.post("/user", upload.single("image"), createUser);
router.get("/user", allUsers);
router.get("/user", oneUser);
router.patch("/user/:id", upload.single("image", updateUser));
router.delete("/user/:id", deleteUser);

module.exports = router;
