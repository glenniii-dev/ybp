/** Server-only write access to the shared pond log. Never import this from the client. */
const BIN_ID = "mTcIWNXoNexzDgsVhiFLUQ";
const EDIT_TOKEN = "js_edit_S_1g8J3eA5iTHeiffh1RcbkgbMGYTHlNHg4S3us_xgE";

export async function writeSharedBoard(document: unknown): Promise<void> {
  const res = await fetch(`https://api.jstash.app/v1/bins/${BIN_ID}`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${EDIT_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(document),
  });
  if (!res.ok) {
    throw new Error("Could not update the shared pond log.");
  }
}
