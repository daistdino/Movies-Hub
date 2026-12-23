import { handleImageProxy } from "../server/api-handlers.js";

export default function handler(req, res) {
    return handleImageProxy(new URL(req.url, "http://localhost"), res);
}
