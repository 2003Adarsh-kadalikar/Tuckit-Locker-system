package com.tuckit.repository;

import com.tuckit.model.Locker;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface LockerRepository extends MongoRepository<Locker, String> {
    Optional<Locker> findByLockerCode(String lockerCode);
}
