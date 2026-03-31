const { GoogleGenerativeAI } = require("@google/generative-ai");
const API_KEY = "AIzaSyBGU3Ta8l6Vy5jVXL4_S3wV-aTu6vibDG4";

async function testSDK() {
  try {
    const genAI = new GoogleGenerativeAI(API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash-image" });
    const result = await model.generateContent("A glowing red apple");
    console.log(JSON.stringify(result.response, null, 2));
  } catch(e) {
    console.log("Error in SDK:", e.message);
  }
}
testSDK();
