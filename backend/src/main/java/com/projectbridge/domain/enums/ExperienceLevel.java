package com.projectbridge.domain.enums;

public enum ExperienceLevel {
    BEGINNER(1),
    INTERMEDIATE(2),
    ADVANCED(3),
    EXPERT(4);

    private final int rank;

    ExperienceLevel(int rank) {
        this.rank = rank;
    }

    public int getRank() {
        return rank;
    }
}
