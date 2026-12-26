const Student = require("../models/Student");
const BorrowRecord = require("../models/BorrowRecord");

const getStudents = async (req, res) => {
  try {
    const { search } = req.query;
    const query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { rollNumber: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { department: { $regex: search, $options: "i" } },
      ];
    }

    const students = await Student.find(query).sort({ createdAt: -1 });
    res.status(200).json(students);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createStudent = async (req, res) => {
  try {
    const { name, rollNumber, email, department, status } = req.body;

    if (!name || !rollNumber || !email || !department) {
      return res.status(400).json({ message: "All student fields are required" });
    }

    const existing = await Student.findOne({ rollNumber: rollNumber.trim().toUpperCase() });
    if (existing) {
      return res.status(400).json({ message: "Student with this roll number already exists" });
    }

    const student = await Student.create({
      name,
      rollNumber: rollNumber.trim().toUpperCase(),
      email,
      department,
      status: status || "Active",
    });

    res.status(201).json(student);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateStudent = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    const { name, rollNumber, email, department, status } = req.body;

    if (rollNumber && rollNumber.trim().toUpperCase() !== student.rollNumber) {
      const duplicate = await Student.findOne({ rollNumber: rollNumber.trim().toUpperCase() });
      if (duplicate) {
        return res.status(400).json({ message: "Another student already uses this roll number" });
      }
      student.rollNumber = rollNumber.trim().toUpperCase();
    }

    student.name = name || student.name;
    student.email = email || student.email;
    student.department = department || student.department;
    student.status = status || student.status;

    const updatedStudent = await student.save();
    res.status(200).json(updatedStudent);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteStudent = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    const activeBorrow = await BorrowRecord.findOne({
      student: student._id,
      status: { $in: ["Issued", "Overdue"] },
    });

    if (activeBorrow) {
      return res.status(400).json({
        message: "Cannot delete student with unreturned books",
      });
    }

    await student.deleteOne();
    res.status(200).json({ message: "Student deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getStudents, createStudent, updateStudent, deleteStudent };
