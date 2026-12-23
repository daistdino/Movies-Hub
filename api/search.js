import { handleSearch } from "../server/api-handlers.js";

export default function handler(req, res) {
    return handleSearch(new URL(req.url, "http://localhost"), res);
}
