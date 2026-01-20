import openai

class LLMClient:
    def __init__(self, model_name: str, base_url: str = "http://localhost:11434/v1"):
        self.client = openai.OpenAI(
            base_url=base_url,
            api_key="ollama",  # Required but ignored by Ollama
        )
        self.model_name = model_name

    def generate_response(self, prompt: str, history: list = None) -> str:
        messages = history or []
        messages.append({"role": "user", "content": prompt})
        
        response = self.client.chat.completions.create(
            model=self.model_name,
            messages=messages,
        )
        return response.choices[0].message.content
