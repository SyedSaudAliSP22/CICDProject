const express = require('express');
const router = express.Router();
const multer = require('multer');
//save file data as buffer
const storage = multer.memoryStorage();
const upload = multer({ storage });
const {
  createAssignment,
  getAllAssignments,
  getAssignmentById,
} = require('../models/submitTask.model');
router.post(
  '/:taskId/assignee/:userId',
  upload.single('submitFile'),
  (req, res, next) => {
    const { file } = req;
    const { taskId, userId } = req.params;
    console.log('Task ID: ', taskId);
    console.log('User ID: ', userId);
    console.log('File Content: ', file);
    createAssignment(file, taskId, userId)
      .then((assignment) => {
        return res.status(201).json(assignment);
      })
      .catch((error) => {
        return res
          .status(500)
          .json({ message: 'Error creating assignment: ' + error });
      });
  }
);

router.get('/', (req, res, next) => {
  getAllAssignments()
    .then((assignments) => {
      return res.status(200).json(assignments);
    })
    .catch((error) => {
      return res
        .status(500)
        .json({ message: 'Error getting all assignments: ', error });
    });
});

router.get('/:id', (req, res, next) => {
  const { id } = req.params;
  getAssignmentById(parseInt(id))
    .then((assignment) => {
      return res.status(200).json(assignment);
    })
    .catch((error) => {
      return res
        .status(500)
        .json({ message: 'Error getting single assignment: ', error });
    });
});

module.exports = router;
