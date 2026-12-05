using System;
using System.Net.Http;
using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;
using System.Text.RegularExpressions;
using System.Threading.Tasks;
using OpenQA.Selenium;

namespace NexusQA.Engines
{
    public static class ApiAuthAndOtpHelper
    {
        private static readonly HttpClient Http = new HttpClient();

        /// <summary>
        /// Authenticates via REST API and injects the bearer token into browser localStorage
        /// to bypass slow UI login screens.
        /// </summary>
        public static async Task LoginViaApiAsync(
            IWebDriver driver,
            string baseUrl,
            string authEndpoint,
            string username,
            string password)
        {
            var payload = JsonSerializer.Serialize(new { username, password });
            var content = new StringContent(payload, Encoding.UTF8, "application/json");
            var response = await Http.PostAsync(authEndpoint, content);
            response.EnsureSuccessStatusCode();

            var json = await response.Content.ReadAsStringAsync();
            using var doc = JsonDocument.Parse(json);
            var token = doc.RootElement.GetProperty("access_token").GetString();

            driver.Navigate().GoToUrl(baseUrl);
            ((IJavaScriptExecutor)driver).ExecuteScript(
                "window.localStorage.setItem('auth_token', arguments[0]);", token);
            driver.Navigate().Refresh();
        }

        /// <summary>
        /// Polls a REST-based test inbox (e.g., Mailosaur / MailSlurp / Graph API)
        /// and extracts a 6-digit OTP without opening a flaky email UI tab.
        /// </summary>
        public static async Task<string> FetchOtpFromInboxApiAsync(
            string inboxApiUrl,
            string apiKey,
            int maxAttempts = 10,
            int delayMs = 2000)
        {
            Http.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", apiKey);

            for (int attempt = 1; attempt <= maxAttempts; attempt++)
            {
                var res = await Http.GetAsync(inboxApiUrl);
                if (res.IsSuccessStatusCode)
                {
                    var body = await res.Content.ReadAsStringAsync();
                    var match = Regex.Match(body, @"\b\d{6}\b");
                    if (match.Success) return match.Value;
                }
                await Task.Delay(delayMs);
            }
            throw new TimeoutException("OTP was not received in test inbox within timeout.");
        }
    }
}
