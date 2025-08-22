import requests
import logging

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


def search_wikipedia(query):
    logger.info(f"🔍 Searching Wikipedia for: '{query}'")
    try:
        search_url = "https://en.wikipedia.org/w/api.php"
        search_params = {
            "action": "query",
            "format": "json",
            "list": "search",
            "srsearch": query,
            "srprop": "snippet",
            "srlimit": 3,
        }

        logger.info(f"📡 Making Wikipedia API request to: {search_url}")
        search_response = requests.get(search_url, params=search_params)
        search_data = search_response.json()

        titles = [item["title"] for item in search_data["query"]["search"]]
        logger.info(f"📚 Found Wikipedia articles: {titles}")

        if not titles:
            logger.warning("⚠️ No Wikipedia articles found")
            return [{"error": "No valid titles found"}]

        content_params = {
            "action": "query",
            "format": "json",
            "titles": "|".join(titles),
            "exintro": False,
            "prop": "extracts",
            "explaintext": True,
            "exsectionformat": "plain",
        }

        logger.info("📖 Fetching article content...")
        content_response = requests.get(search_url, params=content_params)
        content_data = content_response.json()

        results = [
            {
                "title": page_data["title"],
                "content": page_data.get("extract") or "No content available",
            }
            for page_data in content_data["query"]["pages"].values()
        ]

        logger.info(f"✅ Successfully retrieved {len(results)} Wikipedia articles")
        return results

    except Exception as e:
        logger.error(f"❌ Wikipedia search failed: {str(e)}")
        return [{"error": f"Failed to search Wikipedia: {str(e)}"}]
