package com.civiceye.backend.service;

import com.civiceye.backend.dto.PostResponse;
import com.civiceye.backend.enums.Role;
import com.civiceye.backend.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class AiChatContext {
    private final PostService posts;
    private final UserRepository users;
    private final CitizenProfileRepository citizens;
    private final RepresentativeProfileRepository reps;
    private final CommentRepository comments;
    private final PostVoteRepository votes;
    public AiChatContext(PostService posts, UserRepository users, CitizenProfileRepository citizens, RepresentativeProfileRepository reps, CommentRepository comments, PostVoteRepository votes) {
        this.posts=posts; this.users=users; this.citizens=citizens; this.reps=reps; this.comments=comments; this.votes=votes;
    }
    @Transactional(readOnly=true)
    public Map<String,Object> snapshot(long id) {
        var role=users.findById(id).orElseThrow().getRole();
        List<PostResponse> records=new ArrayList<>();
        List<String> areas=new ArrayList<>();
        if(role==Role.ADMIN) { records.addAll(posts.getPosts(null)); areas.add("All published areas"); }
        else if(role==Role.CITIZEN) { citizens.findById(id).ifPresent(p->{areas.add(p.getArea().getName()); records.addAll(posts.getPosts(p.getArea().getAreaId()));}); }
        else { reps.findById(id).ifPresent(p->p.getAreas().forEach(a->{areas.add(a.getName());records.addAll(posts.getPosts(a.getAreaId()));})); }
        records.sort(Comparator.comparing(PostResponse::createdAt).reversed());
        var complaints=records.stream().filter(p->p.complaintStatus()!=null).toList();
        Map<String,Object> result=new LinkedHashMap<>();
        result.put("role",role.name()); result.put("areas",areas); result.put("totalPublishedPosts",records.size()); result.put("totalComplaints",complaints.size());
        result.put("statusCounts",complaints.stream().collect(Collectors.groupingBy(p->p.complaintStatus().name(),Collectors.counting())));
        result.put("categoryCounts",complaints.stream().collect(Collectors.groupingBy(p->Objects.toString(p.categoryName(),"Other"),Collectors.counting())));
        var personal=complaints.stream().filter(p->role==Role.CITIZEN?Objects.equals(p.authorId(),id):role==Role.REPRESENTATIVE&&p.taggedRepresentativeIds()!=null&&p.taggedRepresentativeIds().contains(id)).toList();
        result.put("ownOrTaggedComplaintStatusCounts",personal.stream().collect(Collectors.groupingBy(p->p.complaintStatus().name(),Collectors.counting())));
        result.put("recentRecordLimit",40);
        result.put("recentRecords",records.stream().limit(40).map(p->{Map<String,Object> row=new LinkedHashMap<>(); row.put("postId",p.postId()); row.put("title",p.title()); row.put("description",clip(p.description(),600)); row.put("area",p.areaName()); row.put("category",p.categoryName()); row.put("status",p.complaintStatus()); row.put("severity",p.severity()); row.put("createdAt",p.createdAt().toString()); row.put("ownPost",Objects.equals(p.authorId(),id)); row.put("taggedToYou",p.taggedRepresentativeIds()!=null&&p.taggedRepresentativeIds().contains(id)); row.put("upvotes",votes.countByPost_PostIdAndVoteType(p.postId(),com.civiceye.backend.enums.VoteType.UPVOTE)); row.put("recentCommentSample",comments.findByPost_PostIdOrderByCreatedAtAscCommentIdAsc(p.postId()).stream().filter(c->!c.isDeleted()).sorted(Comparator.comparing(com.civiceye.backend.entity.Comment::getCreatedAt).reversed()).limit(3).map(c->clip(c.getContent(),300)).toList()); return row;}).toList());
        return result;
    }
    private String clip(String s,int n){return s==null?"":s.substring(0,Math.min(n,s.length()));}
}
