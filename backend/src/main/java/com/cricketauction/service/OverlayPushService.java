package com.cricketauction.service;

import com.cricketauction.dto.AuctionStateResponse;
import com.cricketauction.dto.TeamResponse;
import com.cricketauction.entity.Tournament;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class OverlayPushService {
    private final AuctionService auctionService;
    private final TeamService teamService;
    private final TournamentService tournamentService;
    private final SimpMessagingTemplate messagingTemplate;
    private final PlayerService playerService;

    public OverlayPushService(AuctionService auctionService,
                              TeamService teamService,
                              TournamentService tournamentService,
                              SimpMessagingTemplate messagingTemplate,
                              PlayerService playerService) {
        this.auctionService = auctionService;
        this.teamService = teamService;
        this.tournamentService = tournamentService;
        this.messagingTemplate = messagingTemplate;
        this.playerService = playerService;
    }

    @Async("overlayPushExecutor")
    public void pushSnapshot(Long tournamentId) {
        AuctionStateResponse auction = auctionService.getAuctionState(tournamentId);
        pushSnapshotPayload(tournamentId, auction, true, true);
    }

    @Async("overlayPushExecutor")
    public void pushSnapshot(Long tournamentId, AuctionStateResponse auction) {
        pushSnapshotPayload(tournamentId, auction, true, true);
    }

    /**
     * Live auction conductor actions — synchronous so remote overlay viewers receive
     * the frame before the conductor HTTP response finishes (same path as mobile/OBS).
     */
    public void pushLiveAuctionStateNow(Long tournamentId, AuctionStateResponse auction) {
        pushStudioSnapshotPayload(tournamentId, auction, false, false);
    }

    @Async("overlayPushExecutor")
    public void pushLiveAuctionState(Long tournamentId, AuctionStateResponse auction) {
        pushStudioSnapshotPayload(tournamentId, auction, false, false);
    }

    @Async("overlayPushExecutor")
    public void pushLightweightSnapshot(Long tournamentId, AuctionStateResponse auction) {
        pushSnapshotPayload(tournamentId, auction, false, false);
    }

    /** Live bid updates skip pool counts; terminal auction actions include them. */
    public void pushLiveAuctionStateWithPoolNow(Long tournamentId, AuctionStateResponse auction) {
        pushStudioSnapshotPayload(tournamentId, auction, false, true);
    }

    @Async("overlayPushExecutor")
    public void pushLiveAuctionStateWithPool(Long tournamentId, AuctionStateResponse auction) {
        pushStudioSnapshotPayload(tournamentId, auction, false, true);
    }

    @Async("overlayPushExecutor")
    public void pushLightweightSnapshotWithPool(Long tournamentId, AuctionStateResponse auction) {
        pushSnapshotPayload(tournamentId, auction, false, true);
    }

    @Async("overlayPushExecutor")
    public void pushLightweightSnapshot(Long tournamentId) {
        AuctionStateResponse auction = auctionService.getAuctionState(tournamentId);
        pushSnapshotPayload(tournamentId, auction, false, false);
    }

    @Async("overlayPushExecutor")
    public void pushSquadSnapshot(Long tournamentId) {
        AuctionStateResponse auction = auctionService.getAuctionState(tournamentId);
        pushSnapshotPayload(tournamentId, auction, true, true);
    }

    /** Studio overlay screens (Audience Display) — bypasses overlayEnabled gate */
    @Async("overlayPushExecutor")
    public void pushStudioSnapshot(Long tournamentId) {
        AuctionStateResponse auction = auctionService.getAuctionState(tournamentId);
        pushStudioSnapshotPayload(tournamentId, auction, true, true);
    }

    @Async("overlayPushExecutor")
    public void pushBroadcastDisabled(Long tournamentId) {
        messagingTemplate.convertAndSend("/topic/overlay/" + tournamentId + "/snapshot",
                Map.of("broadcastDisabled", true));
    }

    private void pushSnapshotPayload(Long tournamentId, AuctionStateResponse auction, boolean includePlayers, boolean includePoolCounts) {
        Tournament tournament = tournamentService.findById(tournamentId);
        if (!Boolean.TRUE.equals(tournament.getOverlayEnabled())) {
            return;
        }
        pushStudioSnapshotPayload(tournamentId, auction, includePlayers, includePoolCounts);
    }

    private void pushStudioSnapshotPayload(Long tournamentId, AuctionStateResponse auction, boolean includePlayers, boolean includePoolCounts) {
        List<TeamResponse> teams = includePlayers
                ? teamService.getTeamsByTournament(tournamentId)
                : teamService.getTeamSummariesByTournament(tournamentId);
        Map<String, Object> payload = new HashMap<>();
        payload.put("auction", auction);
        payload.put("teams", teams);
        if (includePoolCounts) {
            payload.put("playerPool", playerService.auctionPoolCounts(tournamentId));
        }
        messagingTemplate.convertAndSend("/topic/overlay/" + tournamentId + "/snapshot", payload);
    }
}
