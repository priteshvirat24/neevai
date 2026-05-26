package com.neevai.backend.controller;

import com.neevai.backend.service.IntegrationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/integration")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class IntegrationController {

    private final IntegrationService integrationService;

    @PostMapping("/rfi/{issueId}")
    public ResponseEntity<?> generateDraftRFI(@PathVariable Long issueId) {
        integrationService.generateDraftRFI(issueId);
        return ResponseEntity.ok().body("{\"message\": \"Draft RFI Generated and sent to Procore/Autodesk\"}");
    }
}
