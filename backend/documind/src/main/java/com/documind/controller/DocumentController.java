package com.documind.controller;

import com.documind.entity.Document;
import com.documind.service.DocumentService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/documents")
public class DocumentController {

    private final DocumentService service;

    public DocumentController(DocumentService service) {
        this.service = service;
    }

    @GetMapping
    public List<Document> getAllDocuments() {
        return service.getAllDocuments();
    }

    @GetMapping("/{id}")
    public Document getDocument(@PathVariable Long id) {
        return service.getDocumentById(id);
    }

    @PostMapping
    public Document createDocument(
            @RequestBody Document document) {

        return service.saveDocument(document);
    }

    @PutMapping("/{id}")
    public Document updateDocument(
            @PathVariable Long id,
            @RequestBody Document updatedDocument) {

        Document existing =
                service.getDocumentById(id);

        if (existing == null) {
            return null;
        }

        existing.setTitle(
                updatedDocument.getTitle());

        existing.setPersonName(
                updatedDocument.getPersonName());

        existing.setDocumentType(
                updatedDocument.getDocumentType());

        return service.saveDocument(existing);
    }

    @DeleteMapping("/{id}")
    public void deleteDocument(
            @PathVariable Long id) {

        service.deleteDocument(id);
    }
}