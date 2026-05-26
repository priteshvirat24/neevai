package com.neevai.backend.controller;

import com.neevai.backend.entity.Document;
import com.neevai.backend.entity.DocumentStatus;
import com.neevai.backend.entity.Project;
import com.neevai.backend.repository.DocumentRepository;
import com.neevai.backend.repository.ProjectRepository;
import com.neevai.backend.service.DocumentProcessingService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;

import java.io.File;
import java.io.IOException;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/documents")
@RequiredArgsConstructor
@CrossOrigin(origins = "*") // Allow frontend
public class DocumentController {

    private final DocumentRepository documentRepository;
    private final ProjectRepository projectRepository;
    private final DocumentProcessingService documentProcessingService;

    @GetMapping("/project/{projectId}")
    public List<Document> getDocumentsByProject(@PathVariable Long projectId) {
        return documentRepository.findByProjectId(projectId);
    }

    @GetMapping("/{id}/download")
    public ResponseEntity<Resource> downloadDocument(@PathVariable Long id) {
        Document doc = documentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Document not found"));
        File file = new File(doc.getFilePath());
        if (!file.exists()) {
            return ResponseEntity.notFound().build();
        }
        Resource resource = new FileSystemResource(file);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + doc.getFilename() + "\"")
                .contentType(MediaType.APPLICATION_PDF)
                .body(resource);
    }

    @PostMapping("/upload")
    public ResponseEntity<?> uploadDocument(@RequestParam("file") MultipartFile file,
                                         @RequestParam("projectId") Long projectId) {
        try {
            Project project = projectRepository.findById(projectId)
                    .orElseThrow(() -> new RuntimeException("Project not found"));

            // Save file locally
            String uploadDir = "/tmp/neevai-uploads/";
            File dir = new File(uploadDir);
            if (!dir.exists()) dir.mkdirs();
            
            String filename = UUID.randomUUID().toString() + "_" + file.getOriginalFilename();
            File dest = new File(uploadDir + filename);
            file.transferTo(dest);

            Document doc = new Document();
            doc.setFilename(file.getOriginalFilename());
            doc.setFilePath(dest.getAbsolutePath());
            doc.setProject(project);
            doc.setStatus(DocumentStatus.PENDING);
            doc.setUploadedAt(LocalDateTime.now());
            
            Document savedDoc = documentRepository.save(doc);

            // Trigger Async Processing
            documentProcessingService.processDocumentAsync(savedDoc);

            return ResponseEntity.status(HttpStatus.ACCEPTED).body(savedDoc);

        } catch (IOException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("File upload failed: " + e.getMessage());
        }
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteDocument(@PathVariable Long id) {
        documentRepository.deleteById(id);
        return ResponseEntity.ok().build();
    }
}
