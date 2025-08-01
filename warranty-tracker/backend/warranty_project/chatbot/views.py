from django.shortcuts import render

# Create your views here.
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, permissions
from warranty.models import Warranty
import requests
import json

def build_warranty_context(user):
    warranties = Warranty.objects.filter(user=user)
    if not warranties.exists():
        return "The user has no warranties."

    context_lines = []
    for w in warranties:
        context_lines.append(f"- {w.product_name} from {w.brand}, bought on {w.purchase_date}, expires on {w.expiry_date}")
    return "\n".join(context_lines)

class ChatbotQueryView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        user_query = request.data.get("query")
        if not user_query:
            return Response({"error": "Query not provided."}, status=status.HTTP_400_BAD_REQUEST)

        # Build context
        warranty_context = build_warranty_context(request.user)
        system_prompt = (
            "You are a helpful assistant. If the user's query is a general question about warranties, answer accordingly.\n"
            "If the query is specific to the user's warranties, use the following information:\n"
            + warranty_context +
            "\nIf there's no match, say: 'No matching warranty found.'"
        )

        payload = {
            "model": "mistral",
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_query}
            ],
            "stream": True
        }

        try:
            response = requests.post("http://localhost:11434/api/chat", json=payload, stream=True)

            if response.status_code != 200:
                return Response({"error": "LLM error", "details": response.text}, status=500)

            full_response = ""
            for line in response.iter_lines():
                if line:
                    try:
                        data = json.loads(line)
                        message = data.get("message", {}).get("content")
                        if message:
                            full_response += message
                    except Exception as e:
                        print("Stream parse error:", e)

            if not full_response.strip():
                full_response = "⚠️ No response generated."

            return Response({"response": full_response.strip()}, status=200)

        except Exception as e:
            return Response({"error": "Failed to connect to LLM", "details": str(e)}, status=500)

'''
class ChatbotQueryView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        user_query = request.data.get('query')
        if not user_query:
            return Response({"error": "Query not provided."}, status=status.HTTP_400_BAD_REQUEST)
        

        payload = {
            "model": "mistral",
            "prompt": user_query,
            "max_tokens": 1500,
            "temperature": 0.7
        }

        try:
            response = requests.post("http://localhost:11434/api/generate", json=payload, stream=True)
            if response.status_code != 200:
                return Response({"error": "LLM error", "details": response.text}, status=500)

            full_response = ""
            for line in response.iter_lines():
                if line:
                    try:
                        data = json.loads(line)
                        if "response" in data:
                            full_response += data["response"]
                    except Exception as e:
                        print("Stream parse error:", e)

            return Response({"response": full_response.strip()}, status=200)

        except Exception as e:
            return Response({
                "error": "Failed to connect to LLM",
                "details": str(e)
            }, status=500)
'''
