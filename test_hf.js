import { HfInference } from '@huggingface/inference';
const hf = new HfInference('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');
const models = [
  'mistralai/Mistral-7B-Instruct-v0.2',
  'meta-llama/Llama-3.2-3B-Instruct',
  'Qwen/Qwen2.5-72B-Instruct',
  'mistralai/Mistral-Nemo-Instruct-2407',
  'microsoft/Phi-3-mini-4k-instruct'
];

async function test() {
  for (const model of models) {
    try {
      console.log("Testing:", model);
      const res = await hf.chatCompletion({
        model,
        messages: [{ role: 'user', content: 'Hello' }],
        max_tokens: 10
      });
      console.log("SUCCESS on", model);
    } catch (err) {
      console.error("FAILED on", model, err.message);
    }
  }
}
test();
