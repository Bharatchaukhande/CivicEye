package com.civiceye.backend.controller;

import com.civiceye.backend.dto.ImageUploadResponse;
import com.civiceye.backend.service.ImageService;

import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/images")
public class ImageController {

    private final ImageService imageService;

    public ImageController(ImageService imageService) {
        this.imageService = imageService;
    }

    @PostMapping("/upload")
    public ImageUploadResponse uploadImage(
            @RequestParam("file") MultipartFile file) {

        return imageService.uploadImage(file);
    }
}