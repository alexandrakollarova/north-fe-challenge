import cohere
import json
import logging
from dotenv import load_dotenv
from model import MODEL
from search_wikipedia import search_wikipedia

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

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
    logger.info("🛠️ Processing tool calls...")
    messages.append(
        {
            "role": "assistant",
            "tool_calls": response.message.tool_calls,
            "tool_plan": response.message.tool_plan,
        }
    )

    for tc in response.message.tool_calls:
        logger.info(f"🔧 Executing tool: {tc.function.name}")
        args = json.loads(tc.function.arguments)
        logger.info(f"📝 Tool arguments: {args}")
        
        tool_result = functions_map[tc.function.name](**args)
        logger.info(f" Tool returned {len(tool_result)} results")

        tool_content = []
        for data in tool_result:
            tool_content.append(
                {
                    "type": "document",
                    "document": {"data": json.dumps(data)},
                }
            )

        messages.append(
            {
                "role": "tool",
                "tool_call_id": tc.id,
                "content": tool_content,
            }
        )
    logger.info("✅ Tool calls processing complete")

def get_response_text(response):
    """Helper function to safely extract text from response"""
    try:
        # Log the response structure for debugging
        logger.info(f"📋 Response type: {type(response)}")
        logger.info(f"📋 Response message type: {type(response.message)}")
        logger.info(f"📋 Response message content type: {type(response.message.content)}")
        
        if hasattr(response.message.content, 'text'):
            text = response.message.content.text
            logger.info(f"📋 Text content: {text}")
            return text if text is not None else ""
        elif hasattr(response.message, 'content'):
            # Handle case where content is directly a string
            content = response.message.content
            logger.info(f"📋 Direct content: {content}")
            return str(content) if content is not None else ""
        else:
            logger.error("❌ Unexpected response structure")
            return ""
    except Exception as e:
        logger.error(f"❌ Error extracting text from response: {e}")
        return ""

def response_non_streaming(content, conversation_history, use_wikipedia_tool=False):
    logger.info(f"🚀 Starting non-streaming chat with Wikipedia tool: {'ENABLED' if use_wikipedia_tool else 'DISABLED'}")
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

        logger.info(f"🤖 Making initial AI request with {len(messages)} messages and tools: {len(tools) if use_wikipedia_tool else 0} tools available")
        logger.info(f"📝 User message: {content}")
        logger.info(f"📝 Conversation history length: {len(conversation_history)}")
        
        # Make initial request
        initial_response = co.chat(
            model=MODEL,
            messages=messages,
            tools=tools if use_wikipedia_tool else [],
        )

        logger.info(f"📤 Initial response received")
        logger.info(f"📤 Initial response has tool calls: {bool(initial_response.message.tool_calls)}")

        # If the model has generated tool calls, process them
        if initial_response.message.tool_calls:
            logger.info(f" AI requested {len(initial_response.message.tool_calls)} tool calls")
            process_tool_calls(initial_response, messages)
            
            # Make a second request with tool results
            logger.info("📤 Making final AI request with tool results...")
            final_response = co.chat(
                model=MODEL,
                messages=messages,
                temperature=0.7,
                max_tokens=4000,
            )
            
            logger.info("📤 Final response received")
            result_text = get_response_text(final_response)
            logger.info(f"✅ Final response text length: {len(result_text)}")
            return result_text
        else:
            logger.info("📝 No tool calls requested by AI")
            result_text = get_response_text(initial_response)
            logger.info(f"✅ Initial response text length: {len(result_text)}")
            return result_text

    except Exception as e:
        logger.error(f"❌ Error in non-streaming response: {str(e)}")
        logger.error(f"❌ Exception type: {type(e)}")
        import traceback
        logger.error(f"❌ Full traceback: {traceback.format_exc()}")
        raise e
