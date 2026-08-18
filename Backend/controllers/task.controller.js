import mongoose from "mongoose";
import Task from "../models/task.model.js";

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

export const getTasks = async (req, res) => {
  try {
    const tasks = await Task.find({ owner: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, tasks });
  } catch (error) {
    console.error("Get tasks error:", error);
    res.status(500).json({ success: false, message: "Failed to fetch tasks" });
  }
};

export const getTaskById = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid task id" });
    const task = await Task.findOne({ _id: req.params.id, owner: req.user._id });
    if (!task) return res.status(404).json({ success: false, message: "Task not found" });
    res.json({ success: true, task });
  } catch (error) {
    console.error("Get task error:", error);
    res.status(500).json({ success: false, message: "Failed to fetch task" });
  }
};

export const createTask = async (req, res) => {
  try {
    const { title, description = "", category = "General", completed = false } = req.body;
    if (!title?.trim()) return res.status(400).json({ success: false, message: "Title is required" });

    const task = await Task.create({
      title: title.trim(),
      description: description?.trim() || "",
      category: category?.trim() || "General",
      completed: Boolean(completed),
      owner: req.user._id,
    });

    res.status(201).json({ success: true, task });
  } catch (error) {
    console.error("Create task error:", error);
    res.status(500).json({ success: false, message: "Failed to create task" });
  }
};

export const updateTask = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid task id" });
    const { title, description, category, completed } = req.body;
    const update = {};

    if (title !== undefined) update.title = title.trim();
    if (description !== undefined) update.description = description.trim();
    if (category !== undefined) update.category = category.trim();
    if (completed !== undefined) update.completed = Boolean(completed);

    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, owner: req.user._id },
      update,
      { new: true, runValidators: true }
    );

    if (!task) return res.status(404).json({ success: false, message: "Task not found" });
    res.json({ success: true, task });
  } catch (error) {
    console.error("Update task error:", error);
    res.status(500).json({ success: false, message: "Failed to update task" });
  }
};

export const toggleTask = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid task id" });
    const task = await Task.findOne({ _id: req.params.id, owner: req.user._id });
    if (!task) return res.status(404).json({ success: false, message: "Task not found" });

    task.completed = !task.completed;
    await task.save();
    res.json({ success: true, task });
  } catch (error) {
    console.error("Toggle task error:", error);
    res.status(500).json({ success: false, message: "Failed to update task" });
  }
};

export const deleteTask = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid task id" });
    const task = await Task.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
    if (!task) return res.status(404).json({ success: false, message: "Task not found" });

    res.json({ success: true, message: "Task deleted successfully" });
  } catch (error) {
    console.error("Delete task error:", error);
    res.status(500).json({ success: false, message: "Failed to delete task" });
  }
};
