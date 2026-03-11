require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");

const app = express();
app.use(express.json());

/* -------------------- MONGODB CONNECTION -------------------- */

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.log("DB Error:", err));

/* -------------------- EMPLOYEE SCHEMA -------------------- */

const employeeSchema = new mongoose.Schema(
  {
    employeeId: {
      type: String,
      unique: true,
      required: true
    },

    fullName: {
      type: String,
      required: true,
      trim: true
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true
    },

    phone: {
      type: String,
      required: true
    },

    department: {
      type: String,
      required: true,
      enum: ["HR", "IT", "Finance", "Marketing", "Sales", "Other"]
    },

    designation: {
      type: String,
      required: true
    },

    salary: {
      type: Number,
      required: true,
      min: 0
    },

    dateOfJoining: {
      type: Date,
      required: true
    },

    employmentType: {
      type: String,
      enum: ["Full-time", "Part-time", "Contract"],
      required: true
    },

    status: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active"
    }
  },
  { timestamps: true }
);

const Employee = mongoose.model("Employee", employeeSchema);

/* -------------------- CREATE EMPLOYEE -------------------- */

app.post("/employees", async (req, res, next) => {
  try {
    const employee = new Employee(req.body);

    const savedEmployee = await employee.save();

    res.status(201).json({
      message: "Employee created successfully",
      data: savedEmployee
    });
  } catch (error) {
    next(error);
  }
});

/* -------------------- GET ALL EMPLOYEES -------------------- */

app.get("/employees", async (req, res, next) => {
  try {
    const employees = await Employee.find();

    res.status(200).json(employees);
  } catch (error) {
    next(error);
  }
});

/* -------------------- GET EMPLOYEE BY ID -------------------- */

app.get("/employees/:id", async (req, res, next) => {
  try {
    const employee = await Employee.findById(req.params.id);

    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    res.status(200).json(employee);
  } catch (error) {
    next(error);
  }
});

/* -------------------- UPDATE EMPLOYEE -------------------- */

app.put("/employees/:id", async (req, res, next) => {
  try {
    const updatedEmployee = await Employee.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!updatedEmployee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    res.status(200).json({
      message: "Employee updated",
      data: updatedEmployee
    });
  } catch (error) {
    next(error);
  }
});

/* -------------------- DELETE EMPLOYEE -------------------- */

app.delete("/employees/:id", async (req, res, next) => {
  try {
    const deletedEmployee = await Employee.findByIdAndDelete(req.params.id);

    if (!deletedEmployee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    res.status(200).json({
      message: "Employee deleted successfully"
    });
  } catch (error) {
    next(error);
  }
});

/* -------------------- SEARCH EMPLOYEE -------------------- */

app.get("/employees/search", async (req, res, next) => {
  try {
    const { name, department } = req.query;

    const query = {};

    if (name) {
      query.fullName = { $regex: name, $options: "i" };
    }

    if (department) {
      query.department = department;
    }

    const employees = await Employee.find(query);

    res.status(200).json(employees);
  } catch (error) {
    next(error);
  }
});

/* -------------------- ERROR HANDLING MIDDLEWARE -------------------- */

app.use((err, req, res, next) => {
  console.error(err);

  res.status(500).json({
    message: "Internal Server Error",
    error: err.message
  });
});

/* -------------------- SERVER -------------------- */

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});