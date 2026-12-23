import { handleDetails } from "../server/api-handlers.js";

export default function handler(req, res) {
    return handleDetails(new URL(req.url, "http://localhost"), res);
}
