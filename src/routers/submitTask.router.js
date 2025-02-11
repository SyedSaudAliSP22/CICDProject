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
  deleteAssignmentById,
  gradeAssignmentById,
  getAvgGrade,
  getAssignmentGradeById,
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
    createAssignment(file, parseInt(taskId), parseInt(userId))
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

router.get('/assignment/', (req, res, next) => {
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

router.get('/assignment/:id', (req, res, next) => {
  const { id } = req.params;
  getAssignmentById(parseInt(id))
    .then((assignment) => {
      res.setHeader('Content-Type', assignment.mimeType);
      res.setHeader(
        'Content-Disposition',
        `attachment; filename='${assignment.fileName}'`
      );
      return res.status(200).send(Buffer.from(assignment.fileData));
    })
    .catch((error) => {
      return res
        .status(500)
        .json({ message: 'Error getting single assignment: ', error });
    });
});

router.delete('/:id', (req, res, next) => {
  const { id } = req.params;
  deleteAssignmentById(parseInt(id))
    .then((assignment) => {
      return res.status(200).json(assignment);
    })
    .catch((error) => {
      return res
        .status(500)
        .json({ message: 'Error deleting single assignment: ', error });
    });
});

router.post('/grade/:id', (req, res, next) => {
  const { id } = req.params;
  const { grade } = req.body;
  gradeAssignmentById(parseInt(id), parseInt(grade))
    .then((assignment) => {
      return res.status(200).json(assignment);
    })
    .catch((error) => {
      return res
        .status(500)
        .json({ message: 'Error grading assignment: ', error });
    });
});

router.get('/avgGrade/:taskId', (req, res, next) => {
  const { taskId } = req.params;
  getAvgGrade(parseInt(taskId))
    .then((grade) => {
      return res.status(200).json(grade);
    })
    .catch((error) => {
      return res
        .status(500)
        .json({ message: 'Error getting average grade: ', error });
    });
});

router.get('/gradeUser/:userId/gradeTask/:taskId', (req, res, next) => {
  const { userId, taskId } = req.params;
  getAssignmentGradeById(parseInt(taskId), parseInt(userId))
    .then((assignment) => {
      return res.status(200).json(assignment);
    })
    .catch((error) => {
      return res
        .status(500)
        .json({ message: 'Error getting grade by task and user id: ', error });
    });
});
module.exports = router;
