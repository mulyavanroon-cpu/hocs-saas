/**
 * Community and Peer Learning Hub (3.4.3)
 *
 * Three tabs:
 * 1. Forum — anonymous peer benchmarking discussions
 * 2. Library — curated best practice items (case studies, templates, frameworks, guides)
 * 3. Learning — structured pathways with per-module completion tracking
 *
 * Privacy notice displayed prominently:
 * - Author identities are never stored or displayed
 * - Only industry + organisation size are shown as contextual signals
 * - Posts and replies are moderated before publication
 */

import { useState } from "react";
import { useParams } from "wouter";
import DashboardLayout from "@/components/DashboardLayout";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import {
  BookOpen, CheckCircle2, ChevronRight, Eye, FileText, GraduationCap,
  Heart, Lightbulb, MessageSquare, Plus, Search, Shield, ThumbsUp, Users
} from "lucide-react";

const HOCS_DIMENSIONS = [
  "All Dimensions",
  "Psychological Safety",
  "Critical Engagement",
  "Conscious Ownership",
  "Growth Orientation",
  "Adaptive Flexibility",
];

const CATEGORY_LABELS: Record<string, string> = {
  case_study: "Case Study",
  template: "Template",
  framework: "Framework",
  guide: "Guide",
};

const CATEGORY_COLOURS: Record<string, string> = {
  case_study: "bg-blue-100 text-blue-800",
  template: "bg-purple-100 text-purple-800",
  framework: "bg-amber-100 text-amber-800",
  guide: "bg-green-100 text-green-800",
};

// ─── Privacy Notice Banner ────────────────────────────────────────────────────

function PrivacyBanner() {
  return (
    <div className="flex items-start gap-3 rounded-lg border border-teal-200 bg-teal-50 p-4 text-sm text-teal-800 dark:border-teal-800 dark:bg-teal-950 dark:text-teal-200">
      <Shield className="mt-0.5 h-4 w-4 shrink-0" />
      <div>
        <span className="font-semibold">Anonymous by design.</span>{" "}
        Your identity is never stored or displayed. Posts show only your industry and organisation size as contextual signals.
        All contributions are reviewed by our moderation team before publication.
      </div>
    </div>
  );
}

// ─── Forum Tab ────────────────────────────────────────────────────────────────

function ForumTab({ orgId }: { orgId: number }) {
  const [dimension, setDimension] = useState<string | undefined>(undefined);
  const [newPostOpen, setNewPostOpen] = useState(false);
  const [selectedPostId, setSelectedPostId] = useState<number | null>(null);
  const [postTitle, setPostTitle] = useState("");
  const [postBody, setPostBody] = useState("");
  const [postDimension, setPostDimension] = useState<string | undefined>(undefined);
  const [replyBody, setReplyBody] = useState("");

  const postsQ = trpc.community.listPosts.useQuery({
    dimension: dimension && dimension !== "All Dimensions" ? dimension : undefined,
    limit: 20,
    offset: 0,
  });

  const postQ = trpc.community.getPost.useQuery(
    { postId: selectedPostId! },
    { enabled: selectedPostId !== null }
  );

  const createPost = trpc.community.createPost.useMutation({
    onSuccess: (data) => {
      toast.success(data.message);
      setNewPostOpen(false);
      setPostTitle("");
      setPostBody("");
      setPostDimension(undefined);
      postsQ.refetch();
    },
    onError: (e) => toast.error(e.message),
  });

  const createReply = trpc.community.createReply.useMutation({
    onSuccess: (data) => {
      toast.success(data.message);
      setReplyBody("");
      postQ.refetch();
    },
    onError: (e) => toast.error(e.message),
  });

  const react = trpc.community.react.useMutation({
    onSuccess: () => postQ.refetch(),
    onError: (e) => toast.error(e.message),
  });

  if (selectedPostId !== null && postQ.data) {
    const post = postQ.data;
    return (
      <div className="space-y-4">
        <Button variant="ghost" size="sm" onClick={() => setSelectedPostId(null)} className="gap-1">
          ← Back to discussions
        </Button>
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                {post.dimension && (
                  <Badge variant="outline" className="text-xs">{post.dimension}</Badge>
                )}
                <CardTitle className="text-xl">{post.title}</CardTitle>
                <CardDescription className="text-xs">{post.authorLabel}</CardDescription>
              </div>
              <div className="flex gap-2 shrink-0">
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-1 text-xs"
                  onClick={() => react.mutate({ postId: post.id, type: "helpful" })}
                >
                  <ThumbsUp className="h-3 w-3" /> {post.reactions.helpful} Helpful
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-1 text-xs"
                  onClick={() => react.mutate({ postId: post.id, type: "insightful" })}
                >
                  <Lightbulb className="h-3 w-3" /> {post.reactions.insightful} Insightful
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="whitespace-pre-wrap text-sm leading-relaxed">{post.body}</p>

            <div className="border-t pt-4">
              <h3 className="mb-3 text-sm font-semibold">
                {post.replies.length} {post.replies.length === 1 ? "Reply" : "Replies"}
              </h3>
              <div className="space-y-3">
                {post.replies.map((reply) => (
                  <div key={reply.id} className="rounded-lg bg-muted/40 p-3 text-sm">
                    <p className="whitespace-pre-wrap leading-relaxed">{reply.body}</p>
                    <p className="mt-2 text-xs text-muted-foreground">{reply.authorLabel}</p>
                  </div>
                ))}
                {post.replies.length === 0 && (
                  <p className="text-sm text-muted-foreground">No replies yet. Be the first to contribute.</p>
                )}
              </div>
            </div>

            <div className="border-t pt-4 space-y-2">
              <Label className="text-sm font-medium">Add a reply</Label>
              <Textarea
                placeholder="Share your experience or perspective… (minimum 10 characters)"
                value={replyBody}
                onChange={(e) => setReplyBody(e.target.value)}
                rows={3}
              />
              <Button
                size="sm"
                disabled={replyBody.length < 10 || createReply.isPending}
                onClick={() => createReply.mutate({ orgId, postId: post.id, body: replyBody })}
              >
                Submit Reply for Moderation
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <Select value={dimension ?? "All Dimensions"} onValueChange={(v) => setDimension(v === "All Dimensions" ? undefined : v)}>
          <SelectTrigger className="w-56">
            <SelectValue placeholder="Filter by dimension" />
          </SelectTrigger>
          <SelectContent>
            {HOCS_DIMENSIONS.map((d) => (
              <SelectItem key={d} value={d}>{d}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Dialog open={newPostOpen} onOpenChange={setNewPostOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="gap-1">
              <Plus className="h-4 w-4" /> Start a Discussion
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Start an Anonymous Discussion</DialogTitle>
              <DialogDescription>
                Your identity will not be stored or displayed. Only your industry and organisation size will appear as context.
                Your post will be reviewed before publication.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 pt-2">
              <div className="space-y-1">
                <Label>HOCS Dimension (optional)</Label>
                <Select value={postDimension ?? ""} onValueChange={(v) => setPostDimension(v || undefined)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a dimension…" />
                  </SelectTrigger>
                  <SelectContent>
                    {HOCS_DIMENSIONS.slice(1).map((d) => (
                      <SelectItem key={d} value={d}>{d}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label>Title <span className="text-muted-foreground text-xs">(10–200 characters)</span></Label>
                <Input
                  placeholder="e.g. How are others handling AI governance training for non-technical staff?"
                  value={postTitle}
                  onChange={(e) => setPostTitle(e.target.value)}
                  maxLength={200}
                />
                <p className="text-xs text-muted-foreground text-right">{postTitle.length}/200</p>
              </div>
              <div className="space-y-1">
                <Label>Body <span className="text-muted-foreground text-xs">(20–5,000 characters)</span></Label>
                <Textarea
                  placeholder="Describe your challenge, question, or experience…"
                  value={postBody}
                  onChange={(e) => setPostBody(e.target.value)}
                  rows={5}
                  maxLength={5000}
                />
                <p className="text-xs text-muted-foreground text-right">{postBody.length}/5,000</p>
              </div>
              <Button
                className="w-full"
                disabled={postTitle.length < 10 || postBody.length < 20 || createPost.isPending}
                onClick={() => createPost.mutate({ orgId, dimension: postDimension, title: postTitle, body: postBody })}
              >
                Submit for Moderation
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {postsQ.isLoading && (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 animate-pulse rounded-lg bg-muted" />
          ))}
        </div>
      )}

      {postsQ.data && postsQ.data.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <MessageSquare className="h-10 w-10 text-muted-foreground/40" />
            <div>
              <p className="font-medium">No discussions yet</p>
              <p className="text-sm text-muted-foreground">
                {dimension ? `No approved discussions for ${dimension} yet.` : "Be the first to start an anonymous discussion with peers."}
              </p>
            </div>
            <Button size="sm" onClick={() => setNewPostOpen(true)}>Start the first discussion</Button>
          </CardContent>
        </Card>
      )}

      <div className="space-y-3">
        {postsQ.data?.map((post) => (
          <Card
            key={post.id}
            className="cursor-pointer transition-shadow hover:shadow-md"
            onClick={() => setSelectedPostId(post.id)}
          >
            <CardContent className="flex items-start justify-between gap-4 p-4">
              <div className="min-w-0 flex-1 space-y-1">
                {post.dimension && (
                  <Badge variant="outline" className="text-xs">{post.dimension}</Badge>
                )}
                <p className="font-medium leading-snug">{post.title}</p>
                <p className="line-clamp-2 text-sm text-muted-foreground">{post.body}</p>
                <p className="text-xs text-muted-foreground">{post.authorLabel}</p>
              </div>
              <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-muted-foreground" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

// ─── Best Practice Library Tab ────────────────────────────────────────────────

function LibraryTab() {
  const [search, setSearch] = useState("");
  const [dimension, setDimension] = useState<string | undefined>(undefined);
  const [category, setCategory] = useState<string | undefined>(undefined);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const itemsQ = trpc.community.listLibrary.useQuery({
    dimension: dimension && dimension !== "All Dimensions" ? dimension : undefined,
    category: category as any,
    search: search || undefined,
    limit: 20,
    offset: 0,
  });

  const itemQ = trpc.community.getLibraryItem.useQuery(
    { id: selectedId! },
    { enabled: selectedId !== null }
  );

  if (selectedId !== null && itemQ.data) {
    const item = itemQ.data;
    return (
      <div className="space-y-4">
        <Button variant="ghost" size="sm" onClick={() => setSelectedId(null)} className="gap-1">
          ← Back to library
        </Button>
        <Card>
          <CardHeader>
            <div className="flex items-start gap-3">
              <div className="flex-1 space-y-2">
                <div className="flex flex-wrap gap-2">
                  <Badge className={CATEGORY_COLOURS[item.category] ?? ""}>
                    {CATEGORY_LABELS[item.category] ?? item.category}
                  </Badge>
                  {item.dimension && <Badge variant="outline">{item.dimension}</Badge>}
                  {item.industry && <Badge variant="outline" className="text-xs">{item.industry}</Badge>}
                </div>
                <CardTitle>{item.title}</CardTitle>
                {item.authorLabel && (
                  <CardDescription className="text-xs">{item.authorLabel}</CardDescription>
                )}
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="prose prose-sm max-w-none dark:prose-invert">
              <p className="text-sm leading-relaxed whitespace-pre-wrap">{item.body}</p>
            </div>
            {item.tags && item.tags.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-1">
                {item.tags.map((tag: string) => (
                  <Badge key={tag} variant="secondary" className="text-xs">{tag}</Badge>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by title, summary, or tag…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={dimension ?? "All Dimensions"} onValueChange={(v) => setDimension(v === "All Dimensions" ? undefined : v)}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Dimension" />
          </SelectTrigger>
          <SelectContent>
            {HOCS_DIMENSIONS.map((d) => (
              <SelectItem key={d} value={d}>{d}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={category ?? "all"} onValueChange={(v) => setCategory(v === "all" ? undefined : v)}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            <SelectItem value="case_study">Case Study</SelectItem>
            <SelectItem value="template">Template</SelectItem>
            <SelectItem value="framework">Framework</SelectItem>
            <SelectItem value="guide">Guide</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {itemsQ.isLoading && (
        <div className="grid gap-3 sm:grid-cols-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-36 animate-pulse rounded-lg bg-muted" />
          ))}
        </div>
      )}

      {itemsQ.data && itemsQ.data.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <FileText className="h-10 w-10 text-muted-foreground/40" />
            <div>
              <p className="font-medium">No items found</p>
              <p className="text-sm text-muted-foreground">
                Try adjusting your filters or search terms.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        {itemsQ.data?.map((item) => (
          <Card
            key={item.id}
            className="cursor-pointer transition-shadow hover:shadow-md"
            onClick={() => setSelectedId(item.id)}
          >
            <CardContent className="p-4 space-y-2">
              <div className="flex flex-wrap gap-1">
                <Badge className={`text-xs ${CATEGORY_COLOURS[item.category] ?? ""}`}>
                  {CATEGORY_LABELS[item.category] ?? item.category}
                </Badge>
                {item.dimension && (
                  <Badge variant="outline" className="text-xs">{item.dimension}</Badge>
                )}
              </div>
              <p className="font-medium leading-snug">{item.title}</p>
              <p className="line-clamp-3 text-sm text-muted-foreground">{item.summary}</p>
              {item.tags && item.tags.length > 0 && (
                <div className="flex flex-wrap gap-1 pt-1">
                  {item.tags.slice(0, 3).map((tag: string) => (
                    <Badge key={tag} variant="secondary" className="text-xs">{tag}</Badge>
                  ))}
                  {item.tags.length > 3 && (
                    <Badge variant="secondary" className="text-xs">+{item.tags.length - 3}</Badge>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

// ─── Learning Pathways Tab ────────────────────────────────────────────────────

function LearningTab() {
  const [selectedPathwayId, setSelectedPathwayId] = useState<number | null>(null);
  const [selectedModuleId, setSelectedModuleId] = useState<number | null>(null);

  const pathwaysQ = trpc.community.listPathways.useQuery();

  const pathwayQ = trpc.community.getPathway.useQuery(
    { pathwayId: selectedPathwayId! },
    { enabled: selectedPathwayId !== null }
  );

  const completeModule = trpc.community.completeModule.useMutation({
    onSuccess: (data) => {
      if (data.alreadyCompleted) {
        toast.info("You have already completed this module.");
      } else {
        toast.success("Module marked as complete!");
      }
      pathwayQ.refetch();
      pathwaysQ.refetch();
    },
    onError: (e) => toast.error(e.message),
  });

  // Module detail view
  if (selectedPathwayId !== null && selectedModuleId !== null && pathwayQ.data) {
    const module = pathwayQ.data.modules.find((m) => m.id === selectedModuleId);
    if (!module) return null;

    return (
      <div className="space-y-4">
        <Button variant="ghost" size="sm" onClick={() => setSelectedModuleId(null)} className="gap-1">
          ← Back to pathway
        </Button>
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <Badge variant="outline" className="text-xs">{module.dimension}</Badge>
                <CardTitle>{module.title}</CardTitle>
                <CardDescription>{module.estimatedMinutes} min estimated</CardDescription>
              </div>
              {module.isComplete && (
                <Badge className="bg-green-100 text-green-800 gap-1 shrink-0">
                  <CheckCircle2 className="h-3 w-3" /> Completed
                </Badge>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="text-sm leading-relaxed">{module.description}</p>

            {module.contentBlocks && module.contentBlocks.length > 0 && (
              <div className="space-y-5">
                {module.contentBlocks.map((block: {
                  type: string;
                  title?: string;
                  heading?: string;
                  content?: string;
                  body?: string;
                  prompt?: string;
                }, idx: number) => {
                  // Support both {heading,body} (seed format) and {title,content} (admin format)
                  const blockTitle = block.heading ?? block.title;
                  const blockContent = block.body ?? block.content ?? block.prompt ?? "";
                  const isReflection = block.type === "reflection" || block.type === "quiz";
                  const isLink = block.type === "video_url" || block.type === "resource_link";

                  if (isReflection) {
                    return (
                      <div key={idx} className="rounded-xl border-l-4 border-amber-400 bg-amber-50 p-5">
                        <div className="flex items-center gap-2 mb-2">
                          <Lightbulb className="h-4 w-4 text-amber-600" />
                          <p className="text-xs font-semibold uppercase tracking-wide text-amber-700">Reflection</p>
                        </div>
                        {blockTitle && <p className="text-sm font-semibold text-amber-900 mb-1">{blockTitle}</p>}
                        <p className="text-sm leading-relaxed text-amber-800">{blockContent}</p>
                      </div>
                    );
                  }

                  if (isLink) {
                    return (
                      <div key={idx} className="rounded-lg border p-4">
                        {blockTitle && <p className="mb-2 text-sm font-semibold">{blockTitle}</p>}
                        <a href={blockContent} target="_blank" rel="noopener noreferrer" className="text-sm text-primary underline">
                          {block.type === "video_url" ? "Watch video →" : "View resource →"}
                        </a>
                      </div>
                    );
                  }

                  return (
                    <div key={idx} className="rounded-xl border bg-card p-5 shadow-sm">
                      {blockTitle && (
                        <p className="mb-2 text-sm font-semibold text-foreground">{blockTitle}</p>
                      )}
                      <p className="text-sm leading-relaxed text-muted-foreground whitespace-pre-wrap">{blockContent}</p>
                    </div>
                  );
                })}
              </div>
            )}

            {!module.isComplete && (
              <Button
                className="w-full"
                disabled={completeModule.isPending}
                onClick={() => completeModule.mutate({ moduleId: module.id, pathwayId: selectedPathwayId! })}
              >
                <CheckCircle2 className="mr-2 h-4 w-4" />
                Mark as Complete
              </Button>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  // Pathway detail view
  if (selectedPathwayId !== null && pathwayQ.data) {
    const pathway = pathwayQ.data;
    const completedCount = pathway.modules.filter((m) => m.isComplete).length;
    const totalCount = pathway.modules.length;
    const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

    return (
      <div className="space-y-4">
        <Button variant="ghost" size="sm" onClick={() => setSelectedPathwayId(null)} className="gap-1">
          ← Back to pathways
        </Button>
        <Card>
          <CardHeader>
            <div className="space-y-2">
              <div className="flex flex-wrap gap-1">
                {pathway.dimensions.map((d: string) => (
                  <Badge key={d} variant="outline" className="text-xs">{d}</Badge>
                ))}
              </div>
              <CardTitle>{pathway.title}</CardTitle>
              <CardDescription>{pathway.description}</CardDescription>
            </div>
            <div className="space-y-1 pt-2">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>{completedCount} of {totalCount} modules complete</span>
                <span>{progressPct}%</span>
              </div>
              <Progress value={progressPct} className="h-2" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {pathway.modules.map((module, idx) => (
                <div
                  key={module.id}
                  className="flex cursor-pointer items-center gap-3 rounded-lg border p-3 transition-colors hover:bg-muted/50"
                  onClick={() => setSelectedModuleId(module.id)}
                >
                  <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                    module.isComplete
                      ? "bg-green-100 text-green-700"
                      : "bg-muted text-muted-foreground"
                  }`}>
                    {module.isComplete ? <CheckCircle2 className="h-4 w-4" /> : idx + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium leading-snug">{module.title}</p>
                    <p className="text-xs text-muted-foreground">{module.dimension} · {module.estimatedMinutes} min</p>
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Pathway list view
  return (
    <div className="space-y-4">
      {pathwaysQ.isLoading && (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 animate-pulse rounded-lg bg-muted" />
          ))}
        </div>
      )}

      {pathwaysQ.data && pathwaysQ.data.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <GraduationCap className="h-10 w-10 text-muted-foreground/40" />
            <div>
              <p className="font-medium">No learning pathways available yet</p>
              <p className="text-sm text-muted-foreground">
                Structured learning content aligned to HOCS dimensions will appear here once published.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="space-y-3">
        {pathwaysQ.data?.map((pathway) => (
          <Card
            key={pathway.id}
            className="cursor-pointer transition-shadow hover:shadow-md"
            onClick={() => setSelectedPathwayId(pathway.id)}
          >
            <CardContent className="p-4 space-y-3">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1 flex-1 min-w-0">
                  <div className="flex flex-wrap gap-1">
                    {pathway.dimensions.map((d: string) => (
                      <Badge key={d} variant="outline" className="text-xs">{d}</Badge>
                    ))}
                    {pathway.targetRole && (
                      <Badge variant="secondary" className="text-xs">{pathway.targetRole}</Badge>
                    )}
                  </div>
                  <p className="font-medium">{pathway.title}</p>
                  <p className="line-clamp-2 text-sm text-muted-foreground">{pathway.description}</p>
                </div>
                {pathway.isComplete ? (
                  <Badge className="bg-green-100 text-green-800 gap-1 shrink-0 text-xs">
                    <CheckCircle2 className="h-3 w-3" /> Complete
                  </Badge>
                ) : pathway.progressPct > 0 ? (
                  <Badge variant="secondary" className="shrink-0 text-xs">{pathway.progressPct}% done</Badge>
                ) : null}
              </div>
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>{pathway.moduleCount} modules · {pathway.estimatedMinutes} min</span>
                  <span>{pathway.completedCount}/{pathway.moduleCount} complete</span>
                </div>
                <Progress value={pathway.progressPct} className="h-1.5" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

// ─── Main Community Page ──────────────────────────────────────────────────────

export default function Community() {
  const params = useParams<{ orgId: string }>();
  const orgId = parseInt(params.orgId ?? "0", 10);

  return (
    <DashboardLayout orgId={orgId}>
      <div className="mx-auto max-w-4xl space-y-6 p-6">
        {/* Page header */}
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <BookOpen className="h-6 w-6 text-primary" />
            <h1 className="text-2xl font-bold tracking-tight">Community &amp; Peer Learning</h1>
          </div>
          <p className="text-sm text-muted-foreground">
            Connect anonymously with governance professionals, explore curated best practices, and build your AI governance knowledge.
          </p>
        </div>

        <PrivacyBanner />

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-3">
          <Card>
            <CardContent className="flex items-center gap-3 p-4">
              <MessageSquare className="h-8 w-8 text-primary/60" />
              <div>
                <p className="text-xs text-muted-foreground">Peer Forum</p>
                <p className="text-sm font-semibold">Anonymous discussions</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="flex items-center gap-3 p-4">
              <FileText className="h-8 w-8 text-primary/60" />
              <div>
                <p className="text-xs text-muted-foreground">Best Practice Library</p>
                <p className="text-sm font-semibold">Case studies &amp; templates</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="flex items-center gap-3 p-4">
              <GraduationCap className="h-8 w-8 text-primary/60" />
              <div>
                <p className="text-xs text-muted-foreground">Learning Pathways</p>
                <p className="text-sm font-semibold">Structured by dimension</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="forum">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="forum" className="gap-1.5">
              <MessageSquare className="h-4 w-4" /> Forum
            </TabsTrigger>
            <TabsTrigger value="library" className="gap-1.5">
              <FileText className="h-4 w-4" /> Library
            </TabsTrigger>
            <TabsTrigger value="learning" className="gap-1.5">
              <GraduationCap className="h-4 w-4" /> Learning
            </TabsTrigger>
          </TabsList>

          <TabsContent value="forum" className="mt-4">
            <ForumTab orgId={orgId} />
          </TabsContent>

          <TabsContent value="library" className="mt-4">
            <LibraryTab />
          </TabsContent>

          <TabsContent value="learning" className="mt-4">
            <LearningTab />
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
