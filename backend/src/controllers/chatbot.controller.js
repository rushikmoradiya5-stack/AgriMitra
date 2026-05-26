import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { GEMINI_API_URL } from "../constants.js";
import axios from "axios";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

const RESTRICTION_MESSAGE =
    "🚜 I can only assist with agriculture-related topics. Please ask about farming, crops, weather, soil, or agricultural products!";

const chat = asyncHandler(async (req, res) => {
    const { message, history } = req.body;

    if (!message) {
        throw new ApiError(400, "Message is required");
    }

    if (!history || !Array.isArray(history)) {
        throw new ApiError(400, "History must be an array");
    }

    // Helper to strip HTML tags from history
    const stripHtml = (html) => {
        return html ? html.replace(/<[^>]*>/g, "") : "";
    };

    // Format chat history for Gemini API
    let formattedHistory = history.map((msg) => ({
        role: msg.role === "assistant" ? "model" : msg.role,
        parts: [{ text: stripHtml(msg.content) }],
    }));

    // Remove model greeting if it is the first item (Gemini history must start with user role)
    if (formattedHistory.length > 0 && formattedHistory[0].role === "model") {
        formattedHistory.shift();
    }

    // Append the new message to history
    formattedHistory.push({ role: "user", parts: [{ text: message }] });

    // Step 1: Get AI response with systemInstruction for agricultural topic enforcement
    const response = await axios.post(
        `${GEMINI_API_URL}?key=${GEMINI_API_KEY}`,
        {
            contents: formattedHistory,
            systemInstruction: {
                parts: [
                    {
                        text: "You are AgriMitra AI, a helpful agricultural assistant. You must ONLY assist with agriculture-related topics (farming, crops, weather, soil, or agricultural products). Please include relevant emojis in your response. If the user asks about anything else, you must decline exactly with: '🚜 I can only assist with agriculture-related topics. Please ask about farming, crops, weather, soil, or agricultural products!'"
                    }
                ]
            }
        }
    );

    const finalReply =
        response.data.candidates[0]?.content?.parts[0]?.text ||
        "Sorry, I couldn't process that.";

    return res.status(200).json(new ApiResponse({
        statusCode: 200,
        data: { reply: finalReply },
        message: "Chat response generated successfully"
    }));
});

export { chat };