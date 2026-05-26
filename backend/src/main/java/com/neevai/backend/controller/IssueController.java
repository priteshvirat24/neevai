package com.neevai.backend.controller;

import com.neevai.backend.entity.DocumentStatus;
import com.neevai.backend.entity.Issue;
import com.neevai.backend.repository.DocumentRepository;
import com.neevai.backend.repository.IssueRepository;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/issues")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
@Slf4j
public class IssueController {

    private final IssueRepository issueRepository;
    private final DocumentRepository documentRepository;

    @GetMapping("/document/{documentId}")
    public List<Issue> getIssuesByDocument(@PathVariable Long documentId) {
        return issueRepository.findByDocumentId(documentId);
    }

    // Webhook for AI service
    @PostMapping("/webhook/ai-analysis-complete")
    public ResponseEntity<?> handleAiAnalysisCompletion(@RequestBody AiAnalysisResult result) {
        log.info("Received AI analysis webhook for document {}", result.getDocumentId());
        
        return documentRepository.findById(result.getDocumentId()).map(doc -> {
            doc.setStatus(DocumentStatus.COMPLETED);
            documentRepository.save(doc);

            if (result.getIssues() != null) {
                for (Issue issue : result.getIssues()) {
                    issue.setDocument(doc);
                    issueRepository.save(issue);
                }
            }
            return ResponseEntity.ok().build();
        }).orElseGet(() -> ResponseEntity.notFound().build());
    }

    @Data
    public static class AiAnalysisResult {
        private Long documentId;
        private List<Issue> issues;
    }
}
