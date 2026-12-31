import { ChatOpenAI } from '@langchain/openai';

const model = new ChatOpenAI({
  model: process.env.MODEL_NAME || 'gpt-4o-mini',
  temperature: 0,
  configuration: {
    baseURL: process.env.OPENAI_BASE_URL || 'http://127.0.0.1:8082/v1',
    apiKey: process.env.OPENAI_API_KEY || 'dummy-key',
  },
});

export default model;