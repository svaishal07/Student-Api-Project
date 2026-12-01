const express = require("express");
const router = express.Router();

const {
  getAllStudents,
  getStudentById,
  createStudent,
  updateStudent,
  patchStudent,
  deleteStudent
} = require("../controllers/students.controller");
const { validateStudent } = require("../middlewares/validate_student.middleware");
const upload = require("../middlewares/upload.middleware");


router.get("/", getAllStudents);
router.get("/:id", getStudentById);
// router.post("/", validateStudent, createStudent);
// router.put("/:id", validateStudent, updateStudent);
router.post("/", upload.single("profile_image"), validateStudent, createStudent);
router.put("/:id", upload.single("profile_image"), validateStudent, updateStudent);
router.patch("/:id", upload.single("profile_image"), patchStudent);
router.delete("/:id", deleteStudent);


module.exports = router;