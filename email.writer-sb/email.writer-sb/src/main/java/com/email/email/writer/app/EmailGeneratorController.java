package com.email.email.writer.app;

import lombok.AllArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/email")
@AllArgsConstructor
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:5174", "https://mail.google.com"})
public class EmailGeneratorController {

    private final EmailGeneratorService emailGeneratorService;

    @PostMapping("/generate")
    public ResponseEntity<String> generateEmailReply(
            @RequestBody EmailRequest emailRequest) {

        try {
            String generatedReply =
                    emailGeneratorService.generateEmailReply(emailRequest);

            return ResponseEntity.ok(generatedReply);

        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body("Error generating email: " + e.getMessage());
        }
     }

     @GetMapping("/test-config")
     public ResponseEntity<String> testConfig() {
         return ResponseEntity.ok(emailGeneratorService.getTestConfig());
     }
}