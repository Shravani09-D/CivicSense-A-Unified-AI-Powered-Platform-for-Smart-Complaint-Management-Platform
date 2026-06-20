using System.Net.Http;
using System.Net.Http.Headers;
using Microsoft.Extensions.Options;
using StressIndex.Models;

namespace StressIndex.Services
{
    public class SmsService
    {
        private readonly HttpClient _httpClient;
        private readonly SmsSettings _smsSettings;

        public SmsService(HttpClient httpClient, IOptions<SmsSettings> smsSettings)
        {
            _httpClient = httpClient;
            _smsSettings = smsSettings.Value;
        }

        public async Task<string> SendSmsAsync(string phoneNumber, string message)
        {
            if (string.IsNullOrWhiteSpace(phoneNumber))
                throw new ArgumentException("Phone number is required.");

            if (string.IsNullOrWhiteSpace(message))
                throw new ArgumentException("Message is required.");

            // keep only digits
            phoneNumber = new string(phoneNumber.Where(char.IsDigit).ToArray());

            var request = new HttpRequestMessage(HttpMethod.Post, _smsSettings.ApiUrl);

            request.Headers.Accept.Add(new MediaTypeWithQualityHeaderValue("application/json"));
            request.Headers.Add("authorization", _smsSettings.ApiKey);

            request.Content = new FormUrlEncodedContent(new[]
            {
                new KeyValuePair<string, string>("message", message),
                new KeyValuePair<string, string>("language", "english"),
                new KeyValuePair<string, string>("route", "q"),
                new KeyValuePair<string, string>("numbers", phoneNumber)
            });

            var response = await _httpClient.SendAsync(request);
            var responseBody = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
            {
                throw new Exception($"SMS sending failed. Status: {(int)response.StatusCode}, Response: {responseBody}");
            }

            return responseBody;
        }
    }
}