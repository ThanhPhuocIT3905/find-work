package com.jobportal.backend.repository;

import com.jobportal.backend.entity.JobAlert;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.UUID;

public interface JobAlertRepository extends JpaRepository<JobAlert, UUID> {

    @Query("""
            select a from JobAlert a
            where lower(a.email) = lower(:email)
              and coalesce(a.keyword, '') = coalesce(:keyword, '')
              and coalesce(a.location, '') = coalesce(:location, '')
              and coalesce(a.category, '') = coalesce(:category, '')
            order by a.createdAt asc
            """)
    List<JobAlert> findDuplicates(
            @Param("email") String email,
            @Param("keyword") String keyword,
            @Param("location") String location,
            @Param("category") String category
    );

    long countByIsActiveTrue();
}
