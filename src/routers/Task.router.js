const express = require("express");
const router = express.Router();
const {
  createTask,
  createTaskAssignment,
  getAllTasks,
  getTaskById,
  getTasksByStatus,
  updateTask,
  deleteTask,
  deleteTaskAssignment,
  filterTasks,
} = require("../models/Task.model");
const { verifyToken } = require('../middleware/jwtMiddleware');
const { COMPLETED_STATUS_ID, checkDependenciesCompleted } = require('../models/TaskDependency.model');

// Create a new task
router.post("/", verifyToken, (req, res, next) => {
  const { name, statusId, assignedPersonId } = req.body;
  const changedBy = res.locals.member_id;
  createTask(name, statusId, assignedPersonId, changedBy)
    .then((task) => res.status(201).json(task))
    .catch(next);
});

router.post("/:taskId/assignee/:personId", (req, res, next) => {
  const taskId = req.params.taskId;
  const personId = req.params.personId;
  const changedBy = res.locals.member_id;
  createTaskAssignment(+taskId, +personId, changedBy)
    .then((taskAssignment) => res.status(201).json(taskAssignment))
    .catch(next);
});

// Retrieve all tasks
router.get("/", (req, res, next) => {
  getAllTasks()
    .then((tasks) => res.status(200).json(tasks))
    .catch(next);
});

// Retrieve task by id
router.get("/:id", (req, res, next) => {
  const id = req.params.id;
  getTaskById(parseInt(id))
    .then((task) => res.status(200).json(task))
    .catch(next);
});

// Retrieve tasks by status
router.get("/status/:statusId", (req, res, next) => {
  const { statusId } = req.params;
  getTasksByStatus(parseInt(statusId))
    .then((tasks) => res.status(200).json(tasks))
    .catch(next);
});

// Update a task
router.put("/:id", verifyToken, (req, res, next) => {
  const { id } = req.params;
  const data = req.body;
  const changedBy = res.locals.member_id;

  // If the task status is being updated to "completed" (statusId = 3)
  if (data.statusId === COMPLETED_STATUS_ID) {
    // Check if task dependencies are completed before updating
    checkDependenciesCompleted(parseInt(id))
      .then((dependenciesCompleted) => {
        if (!dependenciesCompleted) {
          // If dependencies are not completed, return an error response without updating the task
          return res.status(400).json({ error: 'Cannot complete this task as dependencies are incomplete.' });
        }
        // Proceed with updating the task if dependencies are completed
        return updateTask(parseInt(id), data, changedBy)
          .then((task) => res.status(200).json(task))
          .catch(next);
      })
      .catch(next); // Error handling for checkDependenciesCompleted
  } else {
    // If status is not being updated to "completed", proceed with task update
    return updateTask(parseInt(id), data, changedBy)
      .then((task) => res.status(200).json(task))
      .catch(next); // Handle any errors from the updateTask function
  }
});

// Delete a task
router.delete("/:id", verifyToken, (req, res, next) => {
  const { id } = req.params;
  const changedBy = res.locals.member_id;
  deleteTask(parseInt(id), changedBy)
    .then((task) => res.status(200).json(task))
    .catch(next);
});

router.delete("/:taskId/assignee/:personId", verifyToken, (req, res, next) => {
  const { taskId, personId } = req.params;
  changedBy = res.locals.member_id;
  deleteTaskAssignment(+taskId, +personId, changedBy)
    .then((taskAssignment) => res.status(200).json(taskAssignment))
    .catch(next);
});

//Ali's code
//Advanced Filter
router.get("/filters/:data", (req, res, next) => {
  //Employ sorting functionality as well such as ascending descending task name order, task status
  //(Remove comment above before CA1 submission)
  //parse the values in JSON to be sent to the model
  const data = JSON.parse(req.params.data);
  //change parameter value
  return filterTasks(data)
    .then(function (tasks) {
      return res.json({ tasks });
    })
    .catch((error) => {
      return res.status(500).json({ error });
    });
});

module.exports = router;
