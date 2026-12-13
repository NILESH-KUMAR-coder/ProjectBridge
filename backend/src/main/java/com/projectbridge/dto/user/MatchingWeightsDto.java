package com.projectbridge.dto.user;

public record MatchingWeightsDto(
        double skillWeight,
        double interestWeight,
        double experienceWeight,
        double availabilityWeight
) {
    public static MatchingWeightsDto defaults() {
        return new MatchingWeightsDto(0.50, 0.20, 0.20, 0.10);
    }
}
