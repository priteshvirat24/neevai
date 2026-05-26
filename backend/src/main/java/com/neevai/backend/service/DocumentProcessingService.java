package com.neevai.backend.service;

import com.neevai.backend.entity.Document;
import com.neevai.backend.entity.DocumentStatus;
import com.neevai.backend.repository.DocumentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class DocumentProcessingService {

    private final DocumentRepository documentRepository;
    private final RestTemplate restTemplate = new RestTemplate();

    @Value("${neevai.ai-service.url:http://localhost:8000}")
    private String aiServiceUrl;

    @Async
    public void processDocumentAsync(Document document) {
        log.info("Starting async processing for document ID: {}, filePath: {}", document.getId(), document.getFilePath());
        
        try {
            document.setStatus(DocumentStatus.PROCESSING);
            documentRepository.save(document);

            // Call Python AI Service
            String analyzeEndpoint = aiServiceUrl + "/analyze";
            
            // Assuming the python service takes the file path and document ID
            Map<String, Object> requestBody = Map.of(
                "documentId", document.getId(),
                "filePath", document.getFilePath()
            );

            log.info("Calling Python service at {}", analyzeEndpoint);
            // Fire and forget; Python service process and calls webhook callback
            restTemplate.postForObject(analyzeEndpoint, requestBody, String.class);

        } catch (Exception e) {
            log.error("Failed to call AI service for document {}", document.getId(), e);
            document.setStatus(DocumentStatus.FAILED);
            documentRepository.save(document);
        }
    }
}
