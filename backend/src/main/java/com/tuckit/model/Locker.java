package com.tuckit.model;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "lockers")
public class Locker {
    @Id
    private String id;

    @Indexed(unique = true)
    private String lockerCode;

    private String location;

    // available | acquired | occupied | overdue
    private String status = "available";
}
