const mongoose = require("mongoose");
const Student = require("../models/student.model");
const cloudinary = require("../config/cloudinary");

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);


const upload_to_cloudinary = async (fileBuffer) => {
//     if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
//         const err = new Error("Cloudinary configuration is incomplete: check CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in .env.");
//         err.statusCode = 503;
//         throw err;
//     }
    return new Promise((resolve, reject) => {
        const upload_stream = cloudinary.uploader.upload_stream({
            folder: "student_profiles",
            resource_type: "image"
        },
            (error, result) => {
                if (error) {
                    reject(error);
                } else {
                    resolve(result);
                }
            });
        upload_stream.end(fileBuffer);
    });
};


const getAllStudents = async (req, res, next) => {
    try {
        const students = await Student.find();
        res.status(200).json({
            success: true,
            count: students.length,
            data: students
        });
    } catch (err) {
        next(err);
    }
};


const getStudentById = async (req, res, next) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid student ID format."
            });
        }
        const student = await Student.findById(id);
        if (!student) {
            return res.status(404).json({
                success: false,
                message: `Student with id ${id} not found.`
            });
        }
        res.status(200).json({
            success: true,
            data: student
        });
    } catch (err) {
        next(err);
    }
};
const createStudent = async (req, res, next) => {
    let image_data = null;
    try {
        const { name, course, year } = req.body;
        if (req.file) {
            image_data = await upload_to_cloudinary(req.file.buffer);
        }
        const newStudent = await Student.create({
            name,
            course,
            year,
            profile_image: image_data?.secure_url || "",
            image_public_id: image_data?.public_id || ""
        });
        res.status(201).json({
            success: true,
            message: "studentdata created ",
            data: newStudent
        });
    } catch (err) {
        if (image_data?.public_id) {
            await cloudinary.uploader.destroy(image_data.public_id)
                .catch(console.error);
        }
        next(err);
    }
};


const updateStudent = async (req, res, next) => {
    let image_data = null;
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid student id"
            });
        }
        const existingStudent = await Student.findById(id);
        if (!existingStudent) {
            return res.status(404).json({
                success: false,
                message: `Student id ${id} not found.`
            });
        }
        const { name, course, year } = req.body;
        const updateFields = { name, course, year };
        if (req.file) {
            image_data = await upload_to_cloudinary(req.file.buffer);
            updateFields.profile_image = image_data.secure_url;
            updateFields.image_public_id = image_data.public_id;
        }
        const updatedStudent = await Student.findByIdAndUpdate(
            id,
            updateFields,
            { new: true, runValidators: true }
        );
        if (req.file && existingStudent.image_public_id) {
            await cloudinary.uploader.destroy(existingStudent.image_public_id).catch(console.error);
        }
        res.status(200).json({
            success: true,
            message: "data updated",
            data: updatedStudent
        });
    } catch (err) {
        if (image_data?.public_id) {
            await cloudinary.uploader.destroy(image_data.public_id).catch(console.error);
        }
        next(err);
    }
};


const patchStudent = async (req, res, next) => {
    let image_data = null;
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid student id"
            });
        }
        const existingStudent = await Student.findById(id);
        if (!existingStudent) {
            return res.status(404).json({
                success: false,
                message: `Student id ${id} not found.`
            });
        }
        const updateFields = { ...(req.body || {}) };
        if (req.file) {
            image_data = await upload_to_cloudinary(req.file.buffer);
            updateFields.profile_image = image_data.secure_url;
            updateFields.image_public_id = image_data.public_id;
        }
        const updatedStudent = await Student.findByIdAndUpdate(
            id,
            { $set: updateFields },
            { new: true, runValidators: true }
        );
        if (req.file && existingStudent.image_public_id) {
            await cloudinary.uploader.destroy(existingStudent.image_public_id).catch(console.error);
        }
        res.status(200).json({
            success: true,
            message: "data updated",
            data: updatedStudent
        });
    } catch (err) {
        if (image_data?.public_id) {
            await cloudinary.uploader.destroy(image_data.public_id).catch(console.error);
        }
        next(err);
    }
};


const deleteStudent = async (req, res, next) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid student ID format."
            });
        }
        const deletedStudent = await Student.findByIdAndDelete(id);
        if (!deletedStudent) {
            return res.status(404).json({
                success: false,
                message: `Student id ${id} not found.`
            });
        }
        if (deletedStudent.image_public_id) {
            await cloudinary.uploader.destroy(deletedStudent.image_public_id).catch(console.error);
        }
        res.status(200).json({
            success: true,
            message: "data deleted",
            data: deletedStudent
        });
    } catch (err) {
        next(err);
    }
};


module.exports = {
    getAllStudents,
    getStudentById,
    createStudent,
    updateStudent,
    patchStudent,
    deleteStudent
};