import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { GoogleGenerativeAI } from "@google/generative-ai";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

const chat = asyncHandler(async (req, res) => {
    const { message, history } = req.body;

    if (!message) {
        throw new ApiError(400, "Message is required");
    }

    if (!history || !Array.isArray(history)) {
        throw new ApiError(400, "History must be an array");
    }

    if (!GEMINI_API_KEY) {
        throw new ApiError(500, "Gemini API key is not configured");
    }

    // Helper to strip HTML tags from history
    const stripHtml = (html) => {
        return html ? html.replace(/<[^>]*>/g, "") : "";
    };

    // Initialize the Gemini client
    const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({
        model: "gemini-3.5-flash-lite",
        systemInstruction:
            "You are AgriMitra AI, a helpful agricultural assistant. You must ONLY assist with agriculture-related topics (farming, crops, weather, soil, or agricultural products). Please include relevant emojis in your response. If the user asks about anything else, you must decline exactly with: '🚜 I can only assist with agriculture-related topics. Please ask about farming, crops, weather, soil, or agricultural products!'",
    });

    // Format chat history for Gemini SDK (exclude last user message — it is passed separately)
    let formattedHistory = history.map((msg) => ({
        role: msg.role === "assistant" ? "model" : msg.role,
        parts: [{ text: stripHtml(msg.content) }],
    }));

    // Remove leading model message (Gemini history must start with user role)
    if (formattedHistory.length > 0 && formattedHistory[0].role === "model") {
        formattedHistory.shift();
    }

    // Start chat session with history
    const chatSession = model.startChat({ history: formattedHistory });

    // Send the new message
    const result = await chatSession.sendMessage(message);
    const finalReply =
        result.response.text() || "Sorry, I couldn't process that.";

    return res.status(200).json(
        new ApiResponse({
            statusCode: 200,
            data: { reply: finalReply },
            message: "Chat response generated successfully",
        })
    );
});

export { chat };