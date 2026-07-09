package com.hcms.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.LocalDateTime;

@Document(collection = "complaints")
public class Complaint {
    @Id
    private String mongoId;
    
    @Indexed(unique = true)
    private String id;
    
    private String name;
    private String room;
    private String category; // Water, Electricity, Cleaning, Internet, Food, Others
    private String date;
    private String description;
    private String status; // Pending, In Progress, Resolved
    private String user; // student username
    private LocalDateTime createdAt = LocalDateTime.now();

    public Complaint() {}

    public Complaint(String id, String name, String room, String category, String date, String description, String status, String user) {
        this.id = id;
        this.name = name;
        this.room = room;
        this.category = category;
        this.date = date;
        this.description = description;
        this.status = status;
        this.user = user;
        this.createdAt = LocalDateTime.now();
    }

    public String getMongoId() {
        return mongoId;
    }

    public void setMongoId(String mongoId) {
        this.mongoId = mongoId;
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getRoom() {
        return room;
    }

    public void setRoom(String room) {
        this.room = room;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public String getDate() {
        return date;
    }

    public void setDate(String date) {
        this.date = date;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getUser() {
        return user;
    }

    public void setUser(String user) {
        this.user = user;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
