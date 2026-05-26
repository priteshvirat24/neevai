package com.neevai.backend.controller;

import com.neevai.backend.entity.Organization;
import com.neevai.backend.entity.Project;
import com.neevai.backend.repository.OrganizationRepository;
import com.neevai.backend.repository.ProjectRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/projects")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class ProjectController {

    private final ProjectRepository projectRepository;
    private final OrganizationRepository organizationRepository;

    @GetMapping
    public List<Project> getAllProjects() {
        return projectRepository.findAll();
    }

    @PostMapping
    public ResponseEntity<Project> createProject(@RequestBody Project project, @RequestParam(defaultValue = "1") Long orgId) {
        Organization org = organizationRepository.findById(orgId)
             .orElseGet(() -> {
                 Organization newOrg = new Organization();
                 newOrg.setName("Default Organization");
                 newOrg.setCreatedAt(LocalDateTime.now());
                 return organizationRepository.save(newOrg);
             });
        project.setOrganization(org);
        project.setCreatedAt(LocalDateTime.now());
        return ResponseEntity.ok(projectRepository.save(project));
    }
}
