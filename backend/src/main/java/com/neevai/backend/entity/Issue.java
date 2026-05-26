package com.neevai.backend.entity;

import jakarta.persistence.*;
import lombok.Data;

import java.time.LocalDateTime;

@Entity
@Table(name = "issues")
@Data
public class Issue {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String type; // e.g., "MEP Clash", "Code Violation"
    
    private Integer severity; // 1-5

    private Integer pageNumber;

    @Column(columnDefinition = "TEXT")
    private String description;
    
    // Bounding box coordinates
    private Double xCoordinate;
    private Double yCoordinate;
    private Double widthObj;
    private Double heightObj;
    
    private String resolutionStatus = "OPEN";

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "document_id", nullable = false)
    private Document document;

    @Column(updatable = false)
    private LocalDateTime detectedAt = LocalDateTime.now();
}
