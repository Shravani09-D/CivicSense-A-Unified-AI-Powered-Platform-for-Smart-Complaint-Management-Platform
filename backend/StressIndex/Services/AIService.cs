using StressIndex.Models;
using System.Text;
using System.Text.Json;

namespace StressIndex.Services
{
    public class AIService
    {
        private readonly HttpClient _httpClient;
        private readonly string _geminiApiKey;
        private readonly string _geminiModel;

        public AIService(HttpClient httpClient, IConfiguration config)
        {
            _httpClient = httpClient;
            _geminiApiKey = config["Gemini:ApiKey"] ?? "";
            _geminiModel = config["Gemini:Model"] ?? "gemini-1.5-flash";
        }

        // Existing rule-based / FastAPI AI
        public async Task<StressPredictionResponse?> PredictStressAsync(StressPredictionRequest request)
        {
            var json = JsonSerializer.Serialize(request);
            Console.WriteLine("Sending to FastAPI: " + json);

            var content = new StringContent(json, Encoding.UTF8, "application/json");
            var response = await _httpClient.PostAsync("http://127.0.0.1:8001/predict-stress", content);

            var resultJson = await response.Content.ReadAsStringAsync();

            Console.WriteLine("FastAPI status: " + response.StatusCode);
            Console.WriteLine("FastAPI response body: " + resultJson);

            if (!response.IsSuccessStatusCode)
                return null;

            return JsonSerializer.Deserialize<StressPredictionResponse>(
                resultJson,
                new JsonSerializerOptions
                {
                    PropertyNameCaseInsensitive = true
                }
            );
        }

        // Gemini image analysis
        public async Task<ImageSafetySuggestionResponse?> AnalyzeComplaintImageAsync(string imagePath)
        {
            Console.WriteLine("=== GEMINI IMAGE START ===");
            Console.WriteLine("Gemini key loaded: " + !string.IsNullOrWhiteSpace(_geminiApiKey));
            Console.WriteLine("Image path: " + imagePath);

            if (string.IsNullOrWhiteSpace(_geminiApiKey))
                throw new Exception("Gemini API key is missing in appsettings.json");

            if (!File.Exists(imagePath))
                throw new Exception("Image file not found: " + imagePath);

            var mimeType = GetMimeType(imagePath);
            Console.WriteLine("Mime type: " + mimeType);

            if (!mimeType.StartsWith("image/"))
                throw new Exception("Unsupported file type: " + mimeType);

            // ===============================
            // RESIZE LARGE IMAGE
            // ===============================

            var imageBytes =
                await File.ReadAllBytesAsync(imagePath);

            if (imageBytes.Length > 1024 * 1024)
            {
                Console.WriteLine(
                    "Large image detected."
                );
            }
            if (imageBytes.Length == 0)
                throw new Exception("Image file is empty.");

            var base64Image = Convert.ToBase64String(imageBytes);

            var requestBody = new
            {
                contents = new object[]
                {
            new
            {
                parts = new object[]
                {
                    new
                    {
                        text = @"Analyze this civic complaint image.

Return ONLY valid JSON in this exact format:
{
  ""issueType"": ""string"",
  ""riskLevel"": ""Low or Medium or High"",
  ""securityMeasures"": [""point1"", ""point2"", ""point3"", ""point4""],
  ""adminNote"": ""short note""
}

Do not return markdown.
Do not return explanation.
Do not wrap in ```."
                    },
                    new
                    {
                        inline_data = new
                        {
                            mime_type = mimeType,
                            data = base64Image
                        }
                    }
                }
            }
                }
            };

            var json = JsonSerializer.Serialize(requestBody);

            var url = $"https://generativelanguage.googleapis.com/v1beta/models/{_geminiModel}:generateContent?key={_geminiApiKey}";

            var response = await _httpClient.PostAsync(
                url,
                new StringContent(json, Encoding.UTF8, "application/json")
            );

            var responseText = await response.Content.ReadAsStringAsync();

            Console.WriteLine("Gemini image status: " + response.StatusCode);
            Console.WriteLine("Gemini image raw response: " + responseText);

            if (!response.IsSuccessStatusCode)
                throw new Exception("Gemini image API failed: " + responseText);

            using var doc = JsonDocument.Parse(responseText);

            if (!doc.RootElement.TryGetProperty("candidates", out var candidates))
                throw new Exception("No candidates found in Gemini response.");

            if (candidates.GetArrayLength() == 0)
                throw new Exception("Candidates array is empty.");

            var parts = candidates[0].GetProperty("content").GetProperty("parts");

            if (parts.GetArrayLength() == 0)
                throw new Exception("No parts found in Gemini response.");

            var text = parts[0].GetProperty("text").GetString();

            if (string.IsNullOrWhiteSpace(text))
                throw new Exception("Gemini returned empty text.");

            Console.WriteLine("Gemini image text: " + text);

            text = ExtractJson(text);

            Console.WriteLine("Cleaned JSON text: " + text);

            var result = JsonSerializer.Deserialize<ImageSafetySuggestionResponse>(
                text,
                new JsonSerializerOptions
                {
                    PropertyNameCaseInsensitive = true
                }
            );

            if (result == null)
                throw new Exception("Failed to deserialize Gemini JSON.");

            Console.WriteLine("=== GEMINI IMAGE END ===");

            return result;
        }

        private static string GetMimeType(string filePath)
        {
            var ext = Path.GetExtension(filePath).ToLowerInvariant();

            return ext switch
            {
                ".jpg" => "image/jpeg",
                ".jpeg" => "image/jpeg",
                ".png" => "image/png",
                ".jfif" => "image/jpeg",
                ".webp" => "image/webp",
                ".gif" => "image/gif",
                _ => "application/octet-stream"
            };
        }



        private static string ExtractJson(string text)
        {
            text = text.Trim();

            if (text.StartsWith("```json"))
                text = text.Replace("```json", "").Replace("```", "").Trim();
            else if (text.StartsWith("```"))
                text = text.Replace("```", "").Trim();

            int start = text.IndexOf('{');
            int end = text.LastIndexOf('}');

            if (start >= 0 && end > start)
            {
                return text.Substring(start, end - start + 1);
            }

            return text;
        }

        public async Task<string> TestGeminiAsync()
        {
            var requestBody = new
            {
                contents = new object[]
                {
            new
            {
                parts = new object[]
                {
                    new { text = "Say hello" }
                }
            }
                }
            };

            var json = JsonSerializer.Serialize(requestBody);

            var url = $"https://generativelanguage.googleapis.com/v1beta/models/{_geminiModel}:generateContent?key={_geminiApiKey}";

            var response = await _httpClient.PostAsync(
                url,
                new StringContent(json, Encoding.UTF8, "application/json")
            );

            return await response.Content.ReadAsStringAsync();
        }
    }
}