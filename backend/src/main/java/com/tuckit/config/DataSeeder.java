package com.tuckit.config;

import com.tuckit.model.Locker;
import com.tuckit.repository.LockerRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    @Autowired
    private LockerRepository lockerRepository;

    @Override
    public void run(String... args) {
        long count = lockerRepository.count();
        if (count == 0) {
            List<Locker> lockers = new ArrayList<>();
            String[] zones = {
                "Zone A - Level 1",
                "Zone B - Level 1",
                "Zone C - Level 2"
            };
            for (int i = 1; i <= 12; i++) {
                Locker locker = new Locker();
                locker.setLockerCode(String.format("L%03d", i));
                locker.setLocation(zones[(i - 1) / 4]);
                locker.setStatus("available");
                lockers.add(locker);
            }
            lockerRepository.saveAll(lockers);
            log.info("✅ Seeded 12 lockers across 3 zones");
        } else {
            log.info("✅ Lockers already seeded ({})", count);
        }
    }
}
