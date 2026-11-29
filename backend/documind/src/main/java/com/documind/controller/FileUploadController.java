package com.documind.controller;

import com.documind.entity.Document;
import com.documind.service.DocumentService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

@RestController
@RequestMapping("/api/documents")
public class FileUploadController {

    private final DocumentService service;

    public FileUploadController(DocumentService service) {
        this.service = service;
    }

    @PostMapping("/upload")
    public ResponseEntity<Document> uploadDocument(
            @RequestParam("file") MultipartFile file,
            @RequestParam("title") String title,
            @RequestParam("personName") String personName,
            @RequestParam("documentType") String documentType) {

        try {
            Path uploadPath = Paths.get("uploads");

            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }

            String fileName = System.currentTimeMillis() + "_" + file.getOriginalFilename();

            Path filePath = uploadPath.resolve(fileName);
            Files.copy(file.getInputStream(), filePath);

            Document document = new Document();
            document.setTitle(title);
            document.setPersonName(personName);
            document.setDocumentType(documentType);
            document.setFileName(fileName);
            document.setFilePath(filePath.toString());

            return ResponseEntity.ok(service.saveDocument(document));

        } catch (IOException e) {
            return ResponseEntity.internalServerError().build();
        }
    }
}