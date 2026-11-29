// Compatibility entrypoint for the old local backend command.
// Never import this server entrypoint into the React application.
require('../api/index').startServer();
