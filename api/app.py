from flask
import Flask, request, Response, jsonify
from flask_cors
import CORS
from response_stream
import response_stream
from response_non_streaming
import response_non_streaming

app = Flask(__name__)
CORS(app)


@app.route("/chat", methods=["POST"])
def chat():
    data = request.get_json()
    if not data or not data.get("content"):
        return "Error: no content provided", 400

    content = data["content"]
    conversation_history = data.get("messages", [])
    use_wikipedia_tool = data.get("use_wikipedia_tool", False)
    stream = data.get("stream", True)

    if stream:
        return Response(
            response_stream(content, conversation_history, use_wikipedia_tool),
            mimetype="text/event-stream",
            headers={
                "Connection": "keep-alive",
                "Cache-Control": "no-cache",
            },
        )
    else:
        response = response_non_streaming(content, conversation_history, use_wikipedia_tool)
        return jsonify({"response": response})


if __name__ == "__main__":
    app.run(
        port=3333,
    )
