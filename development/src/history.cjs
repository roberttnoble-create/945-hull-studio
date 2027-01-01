// Legacy snapshot policy, independent of DOM. Arrays are command-owned.
const {clone}=require('./common.cjs');
function pushSnapshot(history,doc){history.push(doc);if(history.length>40)history.shift()}
function undoSnapshot(doc,history,redoStack){redoStack.push(clone(doc));return history.pop()}
function redoSnapshot(doc,history,redoStack){history.push(clone(doc));return redoStack.pop()}
module.exports={pushSnapshot,undoSnapshot,redoSnapshot};
