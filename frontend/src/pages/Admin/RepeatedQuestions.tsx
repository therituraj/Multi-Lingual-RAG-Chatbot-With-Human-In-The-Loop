import { useQuery } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import Breadcrumb from "../../Components/common/BreadCrumb";
import { useAuthStore } from "../../store/authStore";
import { errorMessage, getRepeatedQuestions, parseUtc } from "../../api/admin/admin";

const COLUMNS = ["Question", "Language", "Asked", "From cache", "Sent to human", "Last asked"];

export const RepeatedQuestions = () => {
  const workspaceId = useAuthStore((state) => state.currentWorkspace?.id) ?? "";
  const { data: questions = [], isLoading, error } = useQuery({
    queryKey: ["repeatedQuestions", workspaceId],
    queryFn: () => getRepeatedQuestions(workspaceId),
    enabled: !!workspaceId,
  });

  return (
    <div>
      <Breadcrumb pageTitle="Repeated Questions" pageDesc="What people ask most, and who answers it" />
      <div className="rounded-2xl border border-gray-200 bg-white p-5 lg:p-6 dark:border-gray-800 dark:bg-white/[0.03]">
        {!workspaceId ? (
          <p className="text-sm text-gray-500 dark:text-gray-400">Select or create a workspace first.</p>
        ) : isLoading ? (
          <p className="text-sm text-gray-500 dark:text-gray-400">Loading questions...</p>
        ) : error ? (
          <p className="text-sm text-red-600 dark:text-red-400">{errorMessage(error)}</p>
        ) : questions.length === 0 ? (
          <p className="py-8 text-center text-sm text-gray-500 dark:text-gray-400">No questions asked yet.</p>
        ) : (
          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-xs text-gray-500 dark:border-gray-800 dark:text-gray-400">
                  {COLUMNS.map((column) => (
                    <th key={column} className="whitespace-nowrap px-3 py-3 font-medium">
                      {column}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {questions.map((question) => (
                  <tr
                    key={question.question}
                    className="border-b border-gray-100 text-gray-600 last:border-0 dark:border-gray-800 dark:text-gray-400"
                  >
                    <td className="min-w-64 px-3 py-3 font-medium text-gray-800 dark:text-white/90">{question.question}</td>
                    <td className="whitespace-nowrap px-3 py-3">{question.language}</td>
                    <td className="px-3 py-3 font-semibold text-gray-800 dark:text-white/90">{question.times_asked}</td>
                    <td className="px-3 py-3">{question.served_from_cache}</td>
                    <td className="px-3 py-3">{question.sent_to_human}</td>
                    <td className="whitespace-nowrap px-3 py-3">
                      {formatDistanceToNow(parseUtc(question.last_asked_at), { addSuffix: true })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
