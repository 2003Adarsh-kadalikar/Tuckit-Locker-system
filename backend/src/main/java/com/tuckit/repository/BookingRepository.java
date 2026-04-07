package com.tuckit.repository;

import com.tuckit.model.Booking;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface BookingRepository extends MongoRepository<Booking, String> {

    List<Booking> findByUserIdAndStatusNotIn(String userId, List<String> statuses);

    List<Booking> findByLockerIdAndStatusNotIn(String lockerId, List<String> statuses);

    List<Booking> findByStatusIn(List<String> statuses);

    Optional<Booking> findByIdAndUserId(String id, String userId);
}
