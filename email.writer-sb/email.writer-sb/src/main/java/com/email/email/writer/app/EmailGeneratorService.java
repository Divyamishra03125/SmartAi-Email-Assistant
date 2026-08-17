package com.email.email.writer.app;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.Map;

@Service
public class EmailGeneratorService {

    private final WebClient webClient;
    private final ObjectMapper objectMapper;

    @Value("${gemini.api.url}")
    private String geminiApiUrl;

    @Value("${gemini.api.key}")
    private String geminiApiKey;

    public EmailGeneratorService(WebClient.Builder webClientBuilder) {
        this.webClient = webClientBuilder.build();
        this.objectMapper = new ObjectMapper();
    }

    public String generateEmailReply(EmailRequest emailRequest) {

        try {

            String prompt = buildPrompt(emailRequest);

            Map<String, Object> requestBody = Map.of(
                    "contents",
                    new Object[]{
                            Map.of(
                                    "parts",
                                    new Object[]{
                                            Map.of("text", prompt)
                                    }
                            )
                    }
            );

            // Auto-detect auth method: AIza keys use ?key= param, AQ. tokens use header
            boolean isApiKey = geminiApiKey.startsWith("AIza");

            String response = webClient.post()
                    .uri(isApiKey ? geminiApiUrl + "?key=" + geminiApiKey : geminiApiUrl)
                    .header("Content-Type", "application/json")
                    .headers(headers -> {
                        if (!isApiKey) {
                            headers.set("x-goog-api-key", geminiApiKey);
                        }
                    })
                    .bodyValue(requestBody)
                    .retrieve()
                    .bodyToMono(String.class)
                    .block();

            JsonNode rootNode = objectMapper.readTree(response);

            return rootNode
                    .path("candidates")
                    .get(0)
                    .path("content")
                    .path("parts")
                    .get(0)
                    .path("text")
                    .asText();

        } catch (Exception e) {
            e.printStackTrace();
            return "Error generating email reply: " + e.getMessage();
        }
    }

    public String getTestConfig() {
        return "URL: " + geminiApiUrl + " | Key Prefix: " + (geminiApiKey != null && geminiApiKey.length() > 5 ? geminiApiKey.substring(0, 10) : "short-or-null") + " | Length: " + (geminiApiKey != null ? geminiApiKey.length() : 0);
    }

    private String buildPrompt(EmailRequest emailRequest) {

        String tone = emailRequest.getTone();

        if (tone == null || tone.isBlank()) {
            tone = "professional";
        }

        return """
                Generate an email reply.

                Tone: %s

                Original Email:
                %s

                Instructions:
                - Reply only with the email body.
                - Do not generate a subject line.
                - Keep the reply concise and professional.
                """.formatted(
                tone,
                emailRequest.getEmailContent()
        );
    }
}