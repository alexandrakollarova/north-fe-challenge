import cohere
import json
from dotenv import load_dotenv
from model import MODEL
from search_wikipedia import search_wikipedia

# Set up environment

load_dotenv()

functions_map = {
    "search_wikipedia": search_wikipedia,
}

tools = [
    {
        "type": "function",
        "function": {
            "name": "search_wikipedia",
            "description": "Search Wikipedia for a query and return the full content of the top matching pages",
            "parameters": {
                "type": "object",
                "properties": {
                    "query": {
                        "type": "string",
                        "description": "The search query to find Wikipedia articles about, for example: 'Crypto', 'Barack Obama', 'NLP'",
                    }
                },
                "required": ["query"],
            },
        },
    },
]

def process_tool_calls(response, messages):
    messages.append(
        {
            "role": "assistant",
            "tool_calls": response.message.tool_calls,
            "tool_plan": response.message.tool_plan,
        }
    )

    for tc in response.message.tool_calls:
        args = json.loads(tc.function.arguments)
        
        tool_result = functions_map[tc.function.name](**args)

        tool_content = []
        for data in tool_result:
            tool_content.append({"type": "text", "text": json.dumps(data)})

        messages.append(
            {
                "role": "tool",
                "tool_call_id": tc.id,
                "content": tool_content,
            }
        )


def get_response_text(response):
    """Helper function to safely extract text from response in multiple shapes."""
    try:
        msg = getattr(response, "message", None)
        if msg is None:
            return ""
        content = getattr(msg, "content", None)

        # Direct text property
        if hasattr(content, "text") and getattr(content, "text") is not None:
            return content.text or ""

        # List of parts with optional text
        if isinstance(content, list):
            parts = []
            for part in content:
                text = getattr(part, "text", None)
                if text:
                    parts.append(text)
            if parts:
                return "".join(parts)

        # Fallback to string coercion
        if content is not None:
            return str(content)

        return ""
    except Exception:
        return ""


def response_non_streaming(content, conversation_history, use_wikipedia_tool=False):
    try:
        co = cohere.ClientV2()

        # Build messages array with conversation history
        messages = [
            {
                "role": "system", 
                "content": "You are a helpful AI assistant. Format your responses using Markdown for better readability:\n\n- Use **bold** and *italic* for emphasis\n- Create headings with # ## ###\n- Use bullet points (- or *) for lists\n- Use numbered lists with each number on a new line (1. 2. 3.)\n- Code blocks with ``` for examples\n- Inline `code` with backticks\n- Use > for quotes\n- Separate paragraphs with blank lines\n\nAlways ensure proper spacing, punctuation, and clear formatting."
            }
        ]
        
        # Add conversation history
        messages.extend(conversation_history)
        
        # Add current user message
        messages.append({"role": "user", "content": content})
        
        # Make initial request
        initial_response = co.chat(
            model=MODEL,
            messages=messages,
            tools=tools if use_wikipedia_tool else [],
        )

        # If the model has generated tool calls, process them and make a second request
        if initial_response.message.tool_calls:
            process_tool_calls(initial_response, messages)
            final_response = co.chat(
                model=MODEL,
                messages=messages,
                temperature=0.7,
                max_tokens=4000,
            )
            result_text = get_response_text(final_response).strip()
            return result_text or "No answer generated."
        else:
            result_text = get_response_text(initial_response).strip()
            return result_text or "No answer generated."

    except Exception as e:
        return f"Error: {str(e)}"
