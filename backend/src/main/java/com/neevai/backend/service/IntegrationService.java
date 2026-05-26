package com.neevai.backend.service;

import com.neevai.backend.entity.Issue;
import com.neevai.backend.repository.IssueRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class IntegrationService {

    private final IssueRepository issueRepository;

    /**
     * Simulates pushing a detected issue's data to a Procore/Autodesk endpoint.
     */
    public void generateDraftRFI(Long issueId) {
        log.info("Generating Draft RFI for Issue ID: {}", issueId);
        
        Issue issue = issueRepository.findById(issueId)
                .orElseThrow(() -> new RuntimeException("Issue not found"));

        // Simulate network call to Procore/Autodesk OAuth 2.0 API
        log.info("Connecting to external construction management API with OAuth 2.0...");
        
        try {
            Thread.sleep(1000); // 1 sec simulation
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }

        // Mock success
        log.info("Successfully pushed Issue [type='{}', severity={}] as a Draft RFI.", issue.getType(), issue.getSeverity());
    }
}
