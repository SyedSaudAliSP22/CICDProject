const express = require('express');
const createError = require('http-errors');

const taskRouter = require('./routers/Task.router');
const statusRouter = require('./routers/Status.router');
const personRouter = require('./routers/Person.router');
const roleRouter = require('./routers/Role.router');
const permissionRouter = require('./routers/Permission.router');
const rolePermissionRouter = require('./routers/RolePermission.router');
const temporaryRoleRequest = require('./routers/TemporaryRoleRequest.router');
const roleAnalyticsRouter = require('./routers/RoleAnalytics.router');
const commentRouter = require('./routers/Comment.router');
const cmtVotesRouter = require('./routers/CommentVote.router');
const auditLogRouter = require('./routers/AuditLog.router');
const taskDependencyRouter = require('./routers/TaskDependency.router');
const submitTaskRouter = require('./routers/submitTask.router');
const path = require('path');

const app = express();
app.use(express.json());


app.use(express.static(path.join(__dirname, 'public')));
app.use('/tasks', taskRouter);
app.use('/statuses', statusRouter);
app.use('/persons', personRouter);
app.use('/roles', roleRouter);
app.use('/permissions', permissionRouter);
app.use('/rolePermissions', rolePermissionRouter);
app.use('/temporaryRoleRequest', temporaryRoleRequest);
app.use('/comments', commentRouter);
app.use('/votes', cmtVotesRouter);
app.use('/auditLogs', auditLogRouter);
app.use('/taskDependencies', taskDependencyRouter);
app.use('/submit', submitTaskRouter);
app.use('/roleAnalytics', roleAnalyticsRouter);

app.use((req, res, next) => {
  next(createError(404, `Unknown resource ${req.method} ${req.originalUrl}`));
});

// eslint-disable-next-line no-unused-vars
app.use((error, req, res, next) => {
  console.error(error);
  res
    .status(error.status || 500)
    .json({ error: error.message || 'Unknown Server Error!' });
});

module.exports = app;
