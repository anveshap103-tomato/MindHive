import axios from 'axios';

const HF_API_KEY = import.meta.env.VITE_HF_API_KEY;
// We'll use a reliable, fast text generation model. 
const MODEL_ID = 'mistralai/Mistral-7B-Instruct-v0.2';

export const generateChatResponse = async (messages, dashboardContext) => {
  if (!HF_API_KEY || HF_API_KEY === 'your_huggingface_api_key_here') {
    return "Error: Hugging Face API key is missing. Please add it to your .env file to enable the AI chatbot.";
  }

  // Construct the prompt strictly bounding the AI to dashboard data
  const systemPrompt = `You are MindHive's dashboard assistant. You MUST ONLY answer questions using the provided Dashboard Data Context below. 
If the answer is not in the context, say "I don't have information about that in the current dashboard data." Do NOT guess or use outside knowledge. Do NOT provide URLs or formatting other than plain text. Keep answers concise.

Dashboard Data Context:
- ISS Current Location: Lat ${dashboardContext.iss?.latitude || 'Unknown'}, Lon ${dashboardContext.iss?.longitude || 'Unknown'}
- ISS Current Speed: ${dashboardContext.iss?.speed ? dashboardContext.iss.speed.toFixed(2) : 'Unknown'} km/h
- ISS Location Name: ${dashboardContext.iss?.locationName || 'Unknown'}
- People in Space: ${dashboardContext.astros?.count || 0} (${(dashboardContext.astros?.people || []).map(p => p.name).join(', ')})
- Latest News Categories Available: ${dashboardContext.newsCategories || 'None'}
- Total News Articles Loaded: ${dashboardContext.newsCount || 0}
- Latest Headlines: ${dashboardContext.headlines ? dashboardContext.headlines.join(' | ') : 'None'}
`;

  // Format messages for Mistral Instruct
  // Format: <s>[INST] System prompt + User message [/INST] Model reply </s>[INST] User message [/INST]
  let promptText = `<s>[INST] ${systemPrompt}\n\n`;
  
  messages.forEach((msg, idx) => {
    if (msg.role === 'user') {
      if (idx === 0) {
        promptText += `User: ${msg.content} [/INST] `;
      } else {
        promptText += `<s>[INST] User: ${msg.content} [/INST] `;
      }
    } else if (msg.role === 'assistant') {
      promptText += `${msg.content} </s>`;
    }
  });

  try {
    const response = await axios.post(
      `https://api-inference.huggingface.co/models/${MODEL_ID}`,
      {
        inputs: promptText,
        parameters: {
          max_new_tokens: 150,
          temperature: 0.3, // Low temp for more factual answers based on context
          return_full_text: false,
        }
      },
      {
        headers: {
          'Authorization': `Bearer ${HF_API_KEY}`,
          'Content-Type': 'application/json',
        }
      }
    );

    if (response.data && response.data[0] && response.data[0].generated_text) {
      let output = response.data[0].generated_text.trim();
      return output;
    }
    
    return "I'm sorry, I couldn't generate a response at this time.";
  } catch (error) {
    console.error('Chatbot API Error:', error);
    if (error.response?.status === 503) {
        return "The AI model is currently loading. Please try again in a few seconds.";
    }
    return "Error: Unable to reach the AI service. Please check your API key and connection.";
  }
};
