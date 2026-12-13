package com.projectbridge.domain.enums;

public enum PreferredExperienceLevel {
    ANY(0),
    BEGINNER(1),
    INTERMEDIATE(2),
    ADVANCED(3),
    EXPERT(4);

    private final int rank;

    PreferredExperienceLevel(int rank) {
        this.rank = rank;
    }

    public int getRank() {
        return rank;
    }
}
