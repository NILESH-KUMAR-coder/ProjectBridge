package com.projectbridge.dto.collaboration;

import java.util.List;

public record MyRequestsResponseDto(
        List<CollaborationRequestDto> outgoingApplications,
        List<CollaborationRequestDto> incomingApplications,
        List<CollaborationRequestDto> invitations
) {}
