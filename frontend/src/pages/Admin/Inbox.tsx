import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { formatDistanceToNow } from "date-fns";
import clsx from "clsx";
import Breadcrumb from "../../Components/common/BreadCrumb";
import { useAuthStore } from "../../store/authStore";
import { errorMessage, getInbox, parseUtc, replyToQuestion } from "../../api/admin/admin";
import type { InboxQuestion } from "../../api/admin/admin";

const REASONS: Record<string, string> = {
  no_match: "Nothing relevant in the knowledge sources",
  no_answer_in_documents: "Related documents don't contain the answer",
  ai_unavailable: "The AI service was unavailable",
  human_requested: "Asked for a person",
  // Reasons stored by earlier versions
  no_matching_faq: "Nothing relevant in the FAQs",
  low_confidence: "The bot was not confident",
};

export const Inbox = () => {
  const workspaceId = useAuthStore((state) => state.currentWorkspace?.id) ?? "";
  const [status, setStatus] = useState<"pending" | "answered">("pending");

  const { data: questions = [], isLoading, error } = useQuery({
    queryKey: ["inbox", workspaceId, status],
    queryFn: () => getInbox(workspaceId, status),
    enabled: !!workspaceId,
    refetchInterval: 10000,
  });

  return (
    <div>
      <Breadcrumb pageTitle="Human Inbox" pageDesc="Questions the chatbot could not answer from your knowledge" />
      <div className="rounded-2xl border border-gray-200 bg-white p-5 lg:p-6 dark:border-gray-800 dark:bg-white/[0.03]">
        <div className="mb-6 inline-flex gap-1 rounded-lg bg-gray-100 p-1 dark:bg-gray-800/80">
          {(["pending", "answered"] as const).map((option) => (
            <button
              key={option}
              aria-pressed={status === option}
              onClick={() => setStatus(option)}
              className={clsx(
                "rounded-md px-4 py-1.5 text-sm font-medium transition-all",
                status === option
                  ? "bg-white text-gray-900 shadow-sm dark:bg-gray-700 dark:text-white"
                  : "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              )}
            >
              {option === "pending" ? "Waiting" : "Answered"}
            </button>
          ))}
        </div>

        {!workspaceId ? (
          <p className="text-sm text-gray-500 dark:text-gray-400">Select or create a workspace first.</p>
        ) : isLoading ? (
          <p className="text-sm text-gray-500 dark:text-gray-400">Loading questions...</p>
        ) : error ? (
          <p className="text-sm text-red-600 dark:text-red-400">{errorMessage(error)}</p>
        ) : questions.length === 0 ? (
          <p className="py-8 text-center text-sm text-gray-500 dark:text-gray-400">
            {status === "pending" ? "No one is waiting for an answer." : "No questions answered yet."}
          </p>
        ) : (
          <div className="space-y-4">
            {questions.map((question) => (
              <QuestionCard key={question.log_id} question={question} workspaceId={workspaceId} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const QuestionCard = ({ question, workspaceId }: { question: InboxQuestion; workspaceId: string }) => {
  const queryClient = useQueryClient();
  // A request to talk to a person isn't a question worth remembering.
  const canRemember = question.reason !== "human_requested";
  const [answer, setAnswer] = useState("");
  const [remember, setRemember] = useState(canRemember);

  const reply = useMutation({
    mutationFn: () => replyToQuestion(workspaceId, question.log_id, { answer, add_to_knowledge: remember }),
    onSuccess: ({ answered, faq_id }) => {
      toast.success(
        `Sent to ${answered} ${answered === 1 ? "person" : "people"}.` +
          (faq_id ? " The bot will answer this itself from now on." : "")
      );
    },
    onError: (error) => toast.error(errorMessage(error)),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["inbox", workspaceId] });
      queryClient.invalidateQueries({ queryKey: ["faqs", workspaceId] });
    },
  });

  return (
    <div className="rounded-xl border border-gray-200 p-4 lg:p-5 dark:border-gray-800">
      <div className="flex items-start justify-between gap-4">
        <p className="text-base font-medium text-gray-800 dark:text-white/90">{question.question}</p>
        {question.times_asked > 1 && (
          <span className="flex-shrink-0 rounded-full bg-orange-50 px-2.5 py-0.5 text-xs font-medium text-orange-700 dark:bg-orange-500/10 dark:text-orange-400">
            Asked {question.times_asked} times
          </span>
        )}
      </div>
      <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
        {REASONS[question.reason ?? ""] ?? "Passed to a person"} •{" "}
        {formatDistanceToNow(parseUtc(question.last_asked_at), { addSuffix: true })}
      </p>

      {question.answer ? (
        <p className="mt-3 whitespace-pre-wrap rounded-lg bg-gray-50 p-3 text-sm text-gray-700 dark:bg-gray-800/50 dark:text-gray-300">
          {question.answer}
        </p>
      ) : (
        <form
          className="mt-4"
          onSubmit={(event) => {
            event.preventDefault();
            reply.mutate();
          }}
        >
          <textarea
            rows={3}
            value={answer}
            onChange={(event) => setAnswer(event.target.value)}
            aria-label={`Answer: ${question.question}`}
            placeholder="Write the answer in the language of the question"
            className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-800 shadow-theme-xs focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-gray-700 dark:bg-gray-800 dark:text-white/90"
          />
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            {canRemember ? (
              <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(event) => setRemember(event.target.checked)}
                  className="h-4 w-4 accent-brand-500"
                />
                Teach the bot this answer (adds a published FAQ)
              </label>
            ) : (
              <span />
            )}
            <button
              type="submit"
              disabled={!answer.trim() || reply.isPending}
              className="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {reply.isPending ? "Sending..." : "Send answer"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
