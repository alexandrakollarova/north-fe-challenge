import cohere
import json
from dotenv import load_dotenv
from model import MODEL
from search_wikipedia import search_wikipedia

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


def response_stream(content, conversation_history, use_wikipedia_tool=False):  # Add conversation_history parameter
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

    initial_response = co.chat(
        model=MODEL,
        messages=messages,
        tools=tools if use_wikipedia_tool else [],
    )

    # If the model has generated tool calls, process them
    if initial_response.message.tool_calls:
        process_tool_calls(initial_response, messages)

    # Stream the final response with any tool results
    response = co.chat_stream(
        model=MODEL, 
        messages=messages,
        temperature=0.7,  # Add some creativity while maintaining formatting
        max_tokens=4000,  # Limit response length
        stop_sequences=[]  # No custom stop sequences
    )

    try:
        for event in response:
            if event.type == "content-delta":
                # Get the text content and preserve all whitespace
                text_content = event.delta.message.content.text
                if text_content is not None:
                    # Send the token as-is without any processing
                    yield f"data: {text_content}\n\n"

        # Signal completion
        yield "data: [DONE]\n\n"
    except Exception as e:
        yield f"data: [ERROR]: {str(e)}\n\n"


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


def response_non_streaming(content, conversation_history, use_wikipedia_tool=False):  # Add conversation_history parameter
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

        # Make a single chat request
        response = co.chat(
            model=MODEL,
            messages=messages,
            tools=tools if use_wikipedia_tool else [],
        )
        
        # Handle different response structures
        if hasattr(response.message.content, 'text'):
            return response.message.content.text
        elif isinstance(response.message.content, list):
            # If content is a list, join the text parts
            text_parts = []
            for part in response.message.content:
                if hasattr(part, 'text'):
                    text_parts.append(part.text)
            return ''.join(text_parts)
        else:
            return str(response.message.content)
    except Exception as e:
        print(f"Error in non-streaming response: {e}")
        return f"Error: {str(e)}"
