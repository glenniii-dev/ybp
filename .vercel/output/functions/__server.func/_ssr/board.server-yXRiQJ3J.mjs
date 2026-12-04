//#region node_modules/.nitro/vite/services/ssr/assets/board.server-yXRiQJ3J.js
/** Server-only write access to the shared pond log. Never import this from the client. */
var BIN_ID = "mTcIWNXoNexzDgsVhiFLUQ";
var EDIT_TOKEN = "js_edit_S_1g8J3eA5iTHeiffh1RcbkgbMGYTHlNHg4S3us_xgE";
async function writeSharedBoard(document) {
	if (!(await fetch(`https://api.jstash.app/v1/bins/${BIN_ID}`, {
		method: "PUT",
		headers: {
			Authorization: `Bearer ${EDIT_TOKEN}`,
			"Content-Type": "application/json"
		},
		body: JSON.stringify(document)
	})).ok) throw new Error("Could not update the shared pond log.");
}
//#endregion
export { writeSharedBoard };
