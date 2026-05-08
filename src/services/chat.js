import axios from 'axios';

const HF_API_KEY = import.meta.env.VITE_HF_API_KEY;
const MODEL_ID = 'meta-llama/Llama-3.3-70B-Instruct';

export const generateChatResponse = async (messages, dashboardContext) => {
  if (!HF_API_KEY || HF_API_KEY === 'your_huggingface_api_key_here') {
    return 'Error: Hugging Face API key is missing. Please add it to your .env file.';
  }

  const systemContent = `You are MindHive's dashboard assistant. Answer ONLY using the dashboard data below. If the answer isn't in the data, say "I don't have that information in the current dashboard data." Be concise, no URLs, plain text only.

Dashboard Data:
- ISS Location: Lat ${dashboardContext.iss?.latitude ?? 'Unknown'}, Lon ${dashboardContext.iss?.longitude ?? 'Unknown'}
- ISS Speed: ${dashboardContext.iss?.speed != null ? dashboardContext.iss.speed.toFixed(2) + ' km/h' : 'Unknown'}
- ISS Over: ${dashboardContext.iss?.locationName || 'Unknown'}
- People in Space: ${dashboardContext.astros?.count ?? 0} (${(dashboardContext.astros?.people || []).map(p => p.name).join(', ') || 'None'})
- News Categories: ${dashboardContext.newsCategories || 'None'}
- Total Articles: ${dashboardContext.newsCount ?? 0}
- Top Headlines: ${dashboardContext.headlines?.join(' | ') || 'None'}`;

  // Build messages array for chat/completions — skip the welcome assistant message
  const chatMessages = [
    { role: 'system', content: systemContent },
    ...messages
      .filter(m => !(m.role === 'assistant' && m.content.startsWith("Hi! I'm MindHive AI")))
      .map(m => ({ role: m.role, content: m.content })),
  ];

  try {
    const response = await axios.post(
      `https://router.huggingface.co/v1/chat/completions`,
      {
        model: MODEL_ID,
        messages: chatMessages,
        max_tokens: 200,
        temperature: 0.3,
      },
      {
        headers: {
          Authorization: `Bearer ${HF_API_KEY}`,
          'Content-Type': 'application/json',
        },
      }
    );

    return response.data?.choices?.[0]?.message?.content?.trim()
      ?? "I'm sorry, I couldn't generate a response.";
  } catch (error) {
    console.error('Chatbot API Error:', error);
    if (error.response?.status === 503) {
      return 'The AI model is loading. Please try again in a few seconds.';
    }
    if (error.response?.status === 401) {
      return 'Invalid API key. Please check your VITE_HF_API_KEY in .env.';
    }
    return `Error: ${error.response?.data?.error || 'Unable to reach the AI service.'}`;
  }
};
