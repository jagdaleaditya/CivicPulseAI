const { askGroq } = require("../services/groqService");

// Test Groq Connection
const testGroq = async (req, res) => {
  try {
    const prompt = "Say Hello from Groq AI in one sentence.";

    const response = await askGroq(prompt);

    res.status(200).json({
      success: true,
      message: response,
    });
  } catch (error) {
    console.error("Groq Test Error:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// AI Complaint Categorization
const categorizeComplaint = async (req, res) => {
  try {
    const { description } = req.body;

    if (!description) {
      return res.status(400).json({
        success: false,
        message: "Complaint description is required",
      });
    }

    const prompt = `
You are an AI assistant for a Civic Complaint Management System.

Analyze the complaint below.

Complaint:
"${description}"

Return ONLY valid JSON in this exact format:

{
  "category": "",
  "priority": ""
}

Allowed Categories:
- Road
- Water
- Electricity
- Garbage
- Drainage
- Street Light
- Other

Allowed Priority:
- High
- Medium
- Low
`;

    const response = await askGroq(prompt);

    // Convert AI response string to JavaScript object
    const aiData = JSON.parse(response);

    res.status(200).json({
      success: true,
      data: aiData,
    });
  } catch (error) {
    console.error("Categorization Error:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  testGroq,
  categorizeComplaint,
};