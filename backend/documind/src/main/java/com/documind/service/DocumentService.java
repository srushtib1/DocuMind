package com.documind.service;
import com.documind.entity.Document;
import com.documind.repository.DocumentRepository;
import org.springframework.stereotype.Service;
import java.util.List;
@Service
public class DocumentService {
    private final DocumentRepository repository;
    public DocumentService(DocumentRepository repository) {
        this.repository = repository;
    }
    public List<Document> getAllDocuments() { return repository.findAll(); }
    public Document getDocumentById(Long id) { return repository.findById(id).orElse(null); }
    public Document saveDocument(Document document) { return repository.save(document); }
    public void deleteDocument(Long id) { repository.deleteById(id); }
}
